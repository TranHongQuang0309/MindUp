<?php

namespace Tests\Feature\AiFeedback;

use App\Jobs\GenerateAiFeedback;
use App\Models\AIFeedback;
use App\Models\Argument;
use App\Models\ArgumentVersion;
use App\Models\AudioRecording;
use App\Models\PracticeContent;
use App\Models\PracticeSession;
use App\Models\User;
use App\Services\AI\FeedbackProvider;
use App\Services\AI\SharedAiQuotaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Mockery\MockInterface;
use Tests\TestCase;

class AiFeedbackApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_request_is_authenticated_owner_scoped_and_idempotent(): void
    {
        Bus::fake([GenerateAiFeedback::class]);
        $owner = User::factory()->create();
        $other = User::factory()->create();
        [$session, $version] = $this->createVersion($owner, 'Một lập luận đã lưu.');
        $url = "/api/v1/practice-sessions/$session->id/versions/$version->id/ai-feedback";

        $this->app['auth']->forgetGuards();
        $this->postJson($url)->assertUnauthorized();
        $this->actingAs($other)->postJson($url)->assertNotFound();
        $this->actingAs($owner)->postJson($url, ['input_text' => 'client text'])->assertUnprocessable();
        $this->actingAs($owner)->postJson($url)->assertAccepted()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.input_source', 'body_snapshot')
            ->assertJsonPath('data.input_text', 'Một lập luận đã lưu.');
        $attempt = AIFeedback::query()->firstOrFail()->attempt_id;
        $this->actingAs($owner)->postJson($url)->assertAccepted();
        $this->assertSame($attempt, AIFeedback::query()->firstOrFail()->attempt_id);
        Bus::assertDispatchedTimes(GenerateAiFeedback::class, 1);
        $this->actingAs($owner)->getJson($url)->assertOk()->assertJsonPath('data.status', 'pending');
    }

    public function test_audio_only_version_requires_and_snapshots_completed_transcript(): void
    {
        Bus::fake([GenerateAiFeedback::class]);
        $user = User::factory()->create();
        [$session, $version] = $this->createVersion($user, null);
        $recording = $version->audioRecording;
        $url = "/api/v1/practice-sessions/$session->id/versions/$version->id/ai-feedback";

        $this->actingAs($user)->postJson($url)->assertUnprocessable();
        $recording->transcription_status = 'completed';
        $recording->transcript = 'Nội dung lấy từ bản chép lời.';
        $recording->save();
        $this->actingAs($user)->postJson($url)->assertAccepted()
            ->assertJsonPath('data.input_source', 'audio_transcript')
            ->assertJsonPath('data.input_text', 'Nội dung lấy từ bản chép lời.');
    }

    public function test_job_persists_three_questions_without_mutating_practice_data(): void
    {
        $user = User::factory()->create();
        [$session, $version, $argument] = $this->createVersion($user, 'Luận điểm cần xem xét.');
        $feedback = $this->feedback($version);
        $provider = $this->mock(FeedbackProvider::class, fn (MockInterface $mock) => $mock
            ->shouldReceive('generateQuestions')->once()->with('Luận điểm cần xem xét.')
            ->andReturn(['Bằng chứng nào hỗ trợ luận điểm này?', 'Giả định nào đang được sử dụng?', 'Có góc nhìn nào khác cần cân nhắc?']));
        $revision = $session->revision;
        $status = $session->status;

        (new GenerateAiFeedback($feedback->id, $feedback->attempt_id))
            ->handle($provider, app(SharedAiQuotaService::class));

        $feedback->refresh();
        $this->assertSame('completed', $feedback->status);
        $this->assertCount(3, $feedback->questions);
        $this->assertSame($revision, $session->fresh()->revision);
        $this->assertSame($status, $session->fresh()->status);
        $this->assertSame('Luận điểm cần xem xét.', $version->fresh()->body_snapshot);
        $this->assertSame('Luận điểm cần xem xét.', $argument->fresh()->body);

        $staleProvider = $this->mock(FeedbackProvider::class, fn (MockInterface $mock) => $mock
            ->shouldNotReceive('generateQuestions'));
        (new GenerateAiFeedback($feedback->id, '22222222-2222-2222-2222-222222222222'))
            ->handle($staleProvider, app(SharedAiQuotaService::class));
        $this->assertCount(3, $feedback->fresh()->questions);
    }

    public function test_completed_is_reused_and_configuration_failure_can_be_retried(): void
    {
        Bus::fake([GenerateAiFeedback::class]);
        $user = User::factory()->create();
        [$session, $version] = $this->createVersion($user, 'Bài lập luận.');
        $feedback = $this->feedback($version);
        $feedback->status = 'completed';
        $feedback->questions = ['Một?', 'Hai?', 'Ba?'];
        $feedback->response_text = '["Một?","Hai?","Ba?"]';
        $feedback->responded_at = now();
        $feedback->finished_at = now();
        $feedback->save();
        $url = "/api/v1/practice-sessions/$session->id/versions/$version->id/ai-feedback";
        $this->actingAs($user)->postJson($url)->assertOk()->assertJsonCount(3, 'data.questions');
        Bus::assertNotDispatched(GenerateAiFeedback::class);

        $feedback->status = 'failed';
        $feedback->error_code = 'provider_not_configured';
        $feedback->error_message = 'Chưa cấu hình.';
        $feedback->retryable = false;
        $feedback->save();
        $oldAttempt = $feedback->attempt_id;
        $this->actingAs($user)->postJson($url)->assertAccepted();
        $this->assertNotSame($oldAttempt, $feedback->fresh()->attempt_id);
    }

    public function test_user_daily_quota_is_shared_across_feedback_versions(): void
    {
        Bus::fake([GenerateAiFeedback::class]);
        config(['ai_feedback.user_daily_requests' => 1]);
        $user = User::factory()->create();
        [$firstSession, $firstVersion] = $this->createVersion($user, 'Bài thứ nhất.');
        [$secondSession, $secondVersion] = $this->createVersion($user, 'Bài thứ hai.');

        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$firstSession->id/versions/$firstVersion->id/ai-feedback"
        )->assertAccepted();
        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$secondSession->id/versions/$secondVersion->id/ai-feedback"
        )->assertUnprocessable();
        Bus::assertDispatchedTimes(GenerateAiFeedback::class, 1);
    }

    private function createVersion(User $user, ?string $body): array
    {
        $content = new PracticeContent;
        $content->creator()->associate($user);
        $content->title = 'Feedback topic';
        $content->description = 'Description';
        $content->scope = 'private';
        $content->status = 'available';
        $content->save();
        $session = new PracticeSession;
        $session->user_id = $user->id;
        $session->practice_content_id = $content->id;
        $session->content_title_snapshot = $content->title;
        $session->content_description_snapshot = $content->description;
        $session->status = 'in_progress';
        $session->revision = 1;
        $session->started_at = now();
        $session->save();
        $argument = new Argument;
        $argument->practice_session_id = $session->id;
        $argument->body = $body;
        $argument->save();
        $recording = null;
        if ($body === null) {
            $recording = new AudioRecording;
            $recording->argument_id = $argument->id;
            $recording->storage_path = 'private/test.webm';
            $recording->mime_type = 'audio/webm';
            $recording->size_bytes = 100;
            $recording->duration_seconds = 10;
            $recording->transcription_status = 'pending';
            $recording->save();
        }
        $version = new ArgumentVersion;
        $version->argument_id = $argument->id;
        $version->version_number = 1;
        $version->body_snapshot = $body;
        $version->audio_recording_id = $recording?->id;
        $version->created_at = now();
        $version->save();

        return [$session, $version, $argument];
    }

    private function feedback(ArgumentVersion $version): AIFeedback
    {
        $feedback = new AIFeedback;
        $feedback->argument_id = $version->argument_id;
        $feedback->argument_version_id = $version->id;
        $feedback->input_text = (string) $version->body_snapshot;
        $feedback->input_source = 'body_snapshot';
        $feedback->status = 'pending';
        $feedback->attempt_id = '11111111-1111-1111-1111-111111111111';
        $feedback->provider = 'gemini';
        $feedback->model = 'test-model';
        $feedback->requested_at = now();
        $feedback->save();

        return $feedback;
    }
}
