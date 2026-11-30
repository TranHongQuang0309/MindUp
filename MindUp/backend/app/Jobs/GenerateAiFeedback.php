<?php

namespace App\Jobs;

use App\Models\AIFeedback;
use App\Services\AI\FeedbackProvider;
use App\Services\AI\GeminiClientException;
use App\Services\AI\SharedAiQuotaService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Throwable;

class GenerateAiFeedback implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout;

    public bool $failOnTimeout = true;

    public function __construct(public int $feedbackId, public string $attemptId)
    {
        $this->timeout = config('ai_feedback.job_timeout_seconds');
    }

    public function backoff(): array
    {
        return [30, 120];
    }

    public function handle(FeedbackProvider $provider, SharedAiQuotaService $quota): void
    {
        $feedback = DB::transaction(function (): ?AIFeedback {
            $feedback = AIFeedback::query()->with('argument.practiceSession.user')
                ->lockForUpdate()->find($this->feedbackId);
            if ($feedback === null || $feedback->attempt_id !== $this->attemptId) {
                return null;
            }
            if ($feedback->argument->practiceSession->user->status !== 'active') {
                $this->markFailed($feedback, 'account_inactive', 'Tài khoản hiện không hoạt động.', true);

                return null;
            }
            $feedback->status = 'processing';
            $feedback->started_at = now();
            $feedback->save();

            return $feedback;
        });
        if ($feedback === null) {
            return;
        }

        $quotaError = $quota->consumeGeminiProviderCall();
        if ($quotaError !== null) {
            $this->handleFailure(new GeminiClientException(
                $quotaError,
                $quotaError === 'application_project_rate_limit' ? 'Hệ thống đang đạt giới hạn tần suất.' : 'Hạn mức AI hôm nay đã hết.',
                $quotaError === 'application_project_rate_limit'
            ));

            return;
        }
        AIFeedback::query()->whereKey($this->feedbackId)->where('attempt_id', $this->attemptId)
            ->increment('provider_calls');

        try {
            $questions = $provider->generateQuestions($feedback->input_text);
        } catch (GeminiClientException $exception) {
            $this->handleFailure($exception);

            return;
        }

        DB::transaction(function () use ($questions): void {
            $feedback = AIFeedback::query()->lockForUpdate()->find($this->feedbackId);
            if ($feedback === null || $feedback->attempt_id !== $this->attemptId) {
                return;
            }
            $feedback->status = 'completed';
            $feedback->questions = $questions;
            $feedback->response_text = json_encode($questions, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            $feedback->error_code = null;
            $feedback->error_message = null;
            $feedback->retryable = false;
            $feedback->responded_at = now();
            $feedback->finished_at = now();
            $feedback->save();
        });
    }

    public function failed(?Throwable $exception): void
    {
        $this->failCurrent('ai_feedback_job_failed', 'Tác vụ tạo câu hỏi đã dừng ngoài dự kiến.', true);
    }

    private function handleFailure(GeminiClientException $exception): void
    {
        $calls = (int) AIFeedback::query()->whereKey($this->feedbackId)
            ->where('attempt_id', $this->attemptId)->value('provider_calls');
        if ($exception->retryable && $calls < 3) {
            $this->updateCurrent('pending', $exception->safeCode, $exception->getMessage(), true, false);
            $this->release(max(1, min($exception->retryAfterSeconds ?? ($calls <= 1 ? 30 : 120), 900)));

            return;
        }
        $this->failCurrent($exception->safeCode, $exception->getMessage(), $exception->retryable);
    }

    private function failCurrent(string $code, string $message, bool $retryable): void
    {
        $this->updateCurrent('failed', $code, $message, $retryable, true);
    }

    private function updateCurrent(string $status, string $code, string $message, bool $retryable, bool $finished): void
    {
        DB::transaction(function () use ($status, $code, $message, $retryable, $finished): void {
            $feedback = AIFeedback::query()->lockForUpdate()->find($this->feedbackId);
            if ($feedback === null || $feedback->attempt_id !== $this->attemptId) {
                return;
            }
            $feedback->status = $status;
            $feedback->error_code = $code;
            $feedback->error_message = $message;
            $feedback->retryable = $retryable;
            $feedback->finished_at = $finished ? now() : null;
            $feedback->save();
        });
    }

    private function markFailed(AIFeedback $feedback, string $code, string $message, bool $retryable): void
    {
        $feedback->status = 'failed';
        $feedback->error_code = $code;
        $feedback->error_message = $message;
        $feedback->retryable = $retryable;
        $feedback->finished_at = now();
        $feedback->save();
    }
}
