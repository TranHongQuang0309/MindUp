<?php

namespace App\Services\AI;

use App\Jobs\GenerateAiFeedback;
use App\Models\AIFeedback;
use App\Models\ArgumentVersion;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class RequestAiFeedbackService
{
    public function __construct(private readonly SharedAiQuotaService $quota) {}

    public function request(User $user, int $sessionId, int $versionId): AIFeedback
    {
        $this->assertDatabaseQueue();

        return DB::transaction(function () use ($user, $sessionId, $versionId): AIFeedback {
            $version = $this->versionQuery($user->id, $sessionId, $versionId)
                ->with('audioRecording')->lockForUpdate()->firstOrFail();
            $feedback = AIFeedback::query()->where('argument_version_id', $version->id)
                ->lockForUpdate()->first();

            if ($feedback?->status === 'completed') {
                return $feedback;
            }
            if ($feedback !== null && in_array($feedback->status, ['pending', 'processing'], true)
                && $feedback->requested_at?->gt(now()->subSeconds(config('ai_feedback.stuck_after_seconds')))) {
                return $feedback;
            }
            if ($feedback?->status === 'failed' && ! $this->canRetry($feedback)) {
                throw ValidationException::withMessages(['feedback' => $feedback->error_message]);
            }

            [$input, $source] = $this->resolveInput($version);
            if (! $this->quota->consumeUserFeedbackRequest($user->id)) {
                throw ValidationException::withMessages(['feedback' => 'Bạn đã dùng hết lượt yêu cầu câu hỏi hôm nay.']);
            }

            $feedback ??= new AIFeedback;
            $feedback->argument_id = $version->argument_id;
            $feedback->argument_version_id = $version->id;
            $feedback->input_text = $input;
            $feedback->input_source = $source;
            $feedback->response_text = null;
            $feedback->questions = null;
            $feedback->status = 'pending';
            $feedback->attempt_id = (string) Str::uuid();
            $feedback->provider_calls = 0;
            $feedback->provider = 'gemini';
            $feedback->model = config('services.gemini.model');
            $feedback->error_code = null;
            $feedback->error_message = null;
            $feedback->retryable = false;
            $feedback->requested_at = now();
            $feedback->started_at = null;
            $feedback->responded_at = null;
            $feedback->finished_at = null;
            $feedback->save();

            Bus::dispatch((new GenerateAiFeedback($feedback->id, $feedback->attempt_id))
                ->onConnection('database')->onQueue(config('ai_feedback.queue'))->beforeCommit());

            return $feedback;
        });
    }

    public function findOwned(int $userId, int $sessionId, int $versionId): AIFeedback
    {
        $version = $this->versionQuery($userId, $sessionId, $versionId)->firstOrFail();

        return AIFeedback::query()->where('argument_version_id', $version->id)->firstOrFail();
    }

    private function versionQuery(int $userId, int $sessionId, int $versionId): Builder
    {
        return ArgumentVersion::query()->whereKey($versionId)
            ->whereHas('argument.practiceSession', fn (Builder $query) => $query
                ->whereKey($sessionId)->where('user_id', $userId));
    }

    private function resolveInput(ArgumentVersion $version): array
    {
        if (is_string($version->body_snapshot) && trim($version->body_snapshot) !== '') {
            return [trim($version->body_snapshot), 'body_snapshot'];
        }
        $recording = $version->audioRecording;
        if ($recording?->transcription_status !== 'completed' || trim((string) $recording->transcript) === '') {
            throw ValidationException::withMessages(['feedback' => 'Phiên bản chỉ có âm thanh cần bản chép lời hoàn tất trước khi yêu cầu câu hỏi.']);
        }

        return [trim($recording->transcript), 'audio_transcript'];
    }

    private function canRetry(AIFeedback $feedback): bool
    {
        return $feedback->retryable || in_array($feedback->error_code, [
            'provider_not_configured', 'provider_authentication_error',
        ], true);
    }

    private function assertDatabaseQueue(): void
    {
        $connection = config('queue.connections.database.connection') ?? config('database.default');
        if (config('queue.connections.database.driver') !== 'database' || $connection !== config('database.default')) {
            throw new RuntimeException('Hàng đợi AI phải dùng cùng kết nối cơ sở dữ liệu.');
        }
        if ((int) config('queue.connections.database.retry_after') <= (int) config('ai_feedback.job_timeout_seconds')) {
            throw new RuntimeException('Queue retry_after phải lớn hơn AI feedback job timeout.');
        }
    }
}
