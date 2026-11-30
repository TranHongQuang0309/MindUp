<?php

namespace Tests\Feature\Transcription;

use App\Jobs\TranscribeAudioRecording;
use App\Models\Argument;
use App\Models\AudioRecording;
use App\Models\PracticeContent;
use App\Models\User;
use App\Services\AI\SharedAiQuotaService;
use App\Services\Audio\InspectAudioFileService;
use App\Services\Transcription\TranscriptionProvider;
use App\Services\Transcription\TranscriptionProviderException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Storage;
use Mockery\MockInterface;
use Tests\TestCase;

class AudioTranscriptionApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_request_and_status_are_authenticated_owner_scoped_and_idempotent(): void
    {
        Storage::fake('local');
        Bus::fake([TranscribeAudioRecording::class]);
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $unverified = User::factory()->unverified()->create();
        $locked = User::factory()->create(['status' => 'locked']);
        [$sessionId, $recording] = $this->createRecording($owner);
        [$otherSessionId, $otherRecording] = $this->createRecording($owner);

        $url = "/api/v1/practice-sessions/$sessionId/audio-recordings/$recording->id/transcription";

        $this->app['auth']->forgetGuards();
        $this->postJson($url)->assertUnauthorized();
        $this->actingAs($unverified)->postJson($url)->assertForbidden();
        $this->actingAs($locked)->postJson($url)->assertForbidden();
        $this->actingAs($other)->postJson($url)->assertNotFound();
        $this->actingAs($owner)->postJson(
            "/api/v1/practice-sessions/$otherSessionId/audio-recordings/$recording->id/transcription"
        )->assertNotFound();
        $this->actingAs($owner)->postJson(
            "/api/v1/practice-sessions/$sessionId/audio-recordings/$otherRecording->id/transcription"
        )->assertNotFound();
        $this->actingAs($owner)->postJson($url, [
            'audio' => 'client-controlled',
            'storage_path' => 'public/file.mp3',
        ])->assertUnprocessable();

        $response = $this->actingAs($owner)->postJson($url)
            ->assertAccepted()
            ->assertJsonPath('data.transcription_status', 'pending')
            ->assertJsonPath('data.transcript', null)
            ->assertJsonPath('data.transcription_error', null)
            ->assertJsonMissingPath('data.storage_path');

        $attemptId = $recording->fresh()->transcription_attempt_id;
        $this->assertNotNull($response->json('data.requested_at'));

        $this->actingAs($owner)->postJson($url)->assertAccepted();
        Bus::assertDispatchedTimes(TranscribeAudioRecording::class, 1);
        $this->assertSame($attemptId, $recording->fresh()->transcription_attempt_id);

        $this->actingAs($owner)->getJson($url)
            ->assertOk()->assertJsonPath('data.transcription_status', 'pending');
    }

    public function test_completed_is_reused_and_retryable_failure_creates_new_attempt(): void
    {
        Storage::fake('local');
        Bus::fake([TranscribeAudioRecording::class]);
        $user = User::factory()->create();
        [$sessionId, $recording] = $this->createRecording($user);
        $url = "/api/v1/practice-sessions/$sessionId/audio-recordings/$recording->id/transcription";

        $recording->transcription_status = 'completed';
        $recording->transcript = 'Existing transcript';
        $recording->transcription_requested_at = now();
        $recording->transcription_finished_at = now();
        $recording->save();

        $this->actingAs($user)->postJson($url)->assertOk()
            ->assertJsonPath('data.transcript', 'Existing transcript');
        Bus::assertNotDispatched(TranscribeAudioRecording::class);

        $recording->transcription_status = 'failed';
        $recording->transcription_retryable = true;
        $recording->transcription_error_code = 'provider_unavailable';
        $recording->transcription_error = 'Temporary failure';
        $recording->save();
        $oldAttempt = $recording->transcription_attempt_id;

        $this->actingAs($user)->postJson($url)->assertAccepted();
        $this->assertNotSame($oldAttempt, $recording->fresh()->transcription_attempt_id);
        Bus::assertDispatchedTimes(TranscribeAudioRecording::class, 1);
    }

    public function test_provider_configuration_failure_can_be_requested_again_after_configuration_is_fixed(): void
    {
        Storage::fake('local');
        Bus::fake([TranscribeAudioRecording::class]);
        $user = User::factory()->create();
        [$sessionId, $recording] = $this->createRecording($user);
        $recording->forceFill([
            'transcription_status' => 'failed',
            'transcription_error_code' => 'provider_not_configured',
            'transcription_error' => 'Dịch vụ chuyển giọng nói chưa được cấu hình.',
            'transcription_retryable' => false,
            'transcription_requested_at' => now(),
            'transcription_finished_at' => now(),
            'transcription_attempt_id' => '11111111-1111-1111-1111-111111111111',
        ])->save();

        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$sessionId/audio-recordings/$recording->id/transcription"
        )->assertAccepted()->assertJsonPath('data.transcription_status', 'pending');

        $recording->refresh();
        $this->assertNotSame('11111111-1111-1111-1111-111111111111', $recording->transcription_attempt_id);
        $this->assertNull($recording->transcription_error_code);
        Bus::assertDispatchedTimes(TranscribeAudioRecording::class, 1);
    }

    public function test_duration_size_and_user_daily_quota_are_enforced(): void
    {
        Storage::fake('local');
        Bus::fake([TranscribeAudioRecording::class]);
        config(['transcription.user_daily_requests' => 1]);
        $user = User::factory()->create();
        [$firstSession, $first] = $this->createRecording($user);
        [$secondSession, $second] = $this->createRecording($user);
        [$longSession, $long] = $this->createRecording($user, 901, 1000);
        [$largeSession, $large] = $this->createRecording($user, 10, 10000001);

        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$firstSession/audio-recordings/$first->id/transcription"
        )->assertAccepted();
        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$secondSession/audio-recordings/$second->id/transcription"
        )->assertUnprocessable();
        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$longSession/audio-recordings/$long->id/transcription"
        )->assertUnprocessable();
        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$largeSession/audio-recordings/$large->id/transcription"
        )->assertUnprocessable();
    }

    public function test_successful_job_only_updates_current_transcription_attempt(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        [$sessionId, $recording] = $this->createRecording($user);
        $recording->transcription_requested_at = now();
        $recording->transcription_attempt_id = '11111111-1111-1111-1111-111111111111';
        $recording->save();
        $session = $recording->argument->practiceSession;

        $provider = $this->mock(TranscriptionProvider::class, function (MockInterface $mock): void {
            $mock->shouldReceive('transcribe')->once()->andReturn('Verified transcript');
        });

        (new TranscribeAudioRecording($recording->id, $recording->transcription_attempt_id))
            ->handle($provider, app(SharedAiQuotaService::class));

        $recording->refresh();
        $this->assertSame('completed', $recording->transcription_status);
        $this->assertSame('Verified transcript', $recording->transcript);
        $this->assertSame(1, $recording->transcription_provider_calls);
        $this->assertSame($session->revision, $session->fresh()->revision);
        $this->assertSame($session->status, $session->fresh()->status);
        $this->assertDatabaseCount('argument_versions', 0);
        $this->assertNull($recording->argument->fresh()->body);

        $staleProvider = $this->mock(TranscriptionProvider::class, function (MockInterface $mock): void {
            $mock->shouldNotReceive('transcribe');
        });
        (new TranscribeAudioRecording($recording->id, '22222222-2222-2222-2222-222222222222'))
            ->handle($staleProvider, app(SharedAiQuotaService::class));
        $this->assertSame('Verified transcript', $recording->fresh()->transcript);
    }

    public function test_retryable_provider_failure_stops_after_three_counted_calls(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        [, $recording] = $this->createRecording($user);
        $recording->transcription_requested_at = now();
        $recording->transcription_attempt_id = '11111111-1111-1111-1111-111111111111';
        $recording->save();
        $provider = $this->mock(TranscriptionProvider::class, function (MockInterface $mock): void {
            $mock->shouldReceive('transcribe')->times(3)->andThrow(
                new TranscriptionProviderException(
                    'provider_unavailable',
                    'Dịch vụ tạm thời không khả dụng.',
                    true
                )
            );
        });
        $job = new TranscribeAudioRecording($recording->id, $recording->transcription_attempt_id);

        $job->handle($provider, app(SharedAiQuotaService::class));
        $this->assertSame('pending', $recording->fresh()->transcription_status);
        $job->handle($provider, app(SharedAiQuotaService::class));
        $job->handle($provider, app(SharedAiQuotaService::class));

        $recording->refresh();
        $this->assertSame('failed', $recording->transcription_status);
        $this->assertSame(3, $recording->transcription_provider_calls);
        $this->assertSame('provider_unavailable', $recording->transcription_error_code);
        $this->assertTrue($recording->transcription_retryable);
    }

    public function test_unknown_duration_is_reinspected_and_original_file_is_preserved(): void
    {
        Storage::fake('local');
        Bus::fake([TranscribeAudioRecording::class]);
        $user = User::factory()->create();
        [$sessionId, $recording] = $this->createRecording($user);
        $recording->duration_seconds = null;
        $recording->save();
        $this->mock(InspectAudioFileService::class, fn (MockInterface $mock) => $mock
            ->shouldReceive('inspect')->once()->andReturn([
                'extension' => 'mp3',
                'mime_type' => 'audio/mpeg',
                'duration_seconds' => null,
            ]));

        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$sessionId/audio-recordings/$recording->id/transcription"
        )->assertUnprocessable();

        Storage::disk('local')->assertExists($recording->storage_path);
        Bus::assertNotDispatched(TranscribeAudioRecording::class);
    }

    public function test_shared_provider_quota_is_atomic_across_daily_and_minute_windows(): void
    {
        config([
            'transcription.project_daily_calls' => 2,
            'transcription.project_calls_per_minute' => 1,
        ]);
        $quota = app(SharedAiQuotaService::class);

        $this->assertNull($quota->consumeGeminiProviderCall());
        $this->assertSame('application_project_rate_limit', $quota->consumeGeminiProviderCall());
        $this->assertDatabaseHas('ai_usage_counters', [
            'scope' => 'project:gemini:daily',
            'usage_count' => 1,
        ]);
        $this->assertDatabaseHas('ai_usage_counters', [
            'scope' => 'project:gemini:rpm',
            'usage_count' => 1,
        ]);
    }

    public function test_locked_account_and_deleted_session_stop_job_safely(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        [$sessionId, $recording] = $this->createRecording($user);
        $user->status = 'locked';
        $user->save();
        $recording->transcription_requested_at = now();
        $recording->transcription_attempt_id = '11111111-1111-1111-1111-111111111111';
        $recording->save();
        $provider = $this->mock(TranscriptionProvider::class, fn (MockInterface $mock) => $mock->shouldNotReceive('transcribe'));

        (new TranscribeAudioRecording($recording->id, $recording->transcription_attempt_id))
            ->handle($provider, app(SharedAiQuotaService::class));
        $this->assertSame('account_inactive', $recording->fresh()->transcription_error_code);

        $recordingId = $recording->id;
        $recording->argument->practiceSession->delete();
        (new TranscribeAudioRecording($recordingId, $recording->transcription_attempt_id))
            ->handle($provider, app(SharedAiQuotaService::class));
        $this->assertDatabaseMissing('audio_recordings', ['id' => $recordingId]);
    }

    private function createRecording(User $user, float $duration = 10, int $size = 1000): array
    {
        $content = new PracticeContent;
        $content->creator()->associate($user);
        $content->title = 'Transcription topic';
        $content->description = 'Description';
        $content->scope = 'private';
        $content->status = 'available';
        $content->save();

        $sessionId = (int) $this->actingAs($user)->postJson('/api/v1/practice-sessions', [
            'practice_content_id' => $content->id,
        ])->assertCreated()->json('data.id');
        $argument = Argument::query()->where('practice_session_id', $sessionId)->firstOrFail();
        $path = "practice-audio/$user->id/$sessionId/test-$argument->id.mp3";
        Storage::disk('local')->put($path, str_repeat('a', $size));

        $recording = new AudioRecording;
        $recording->argument()->associate($argument);
        $recording->storage_path = $path;
        $recording->mime_type = 'audio/mpeg';
        $recording->size_bytes = $size;
        $recording->duration_seconds = $duration;
        $recording->transcription_status = 'pending';
        $recording->save();

        return [$sessionId, $recording];
    }
}
