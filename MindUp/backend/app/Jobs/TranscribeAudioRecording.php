<?php

namespace App\Jobs;

use App\Models\AudioRecording;
use App\Services\AI\SharedAiQuotaService;
use App\Services\Transcription\TranscriptionProvider;
use App\Services\Transcription\TranscriptionProviderException;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class TranscribeAudioRecording implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 150;

    public bool $failOnTimeout = true;

    public function __construct(public int $recordingId, public string $attemptId) {}

    public function backoff(): array
    {
        return [30, 120];
    }

    public function handle(TranscriptionProvider $provider, SharedAiQuotaService $quota): void
    {
        $recording = DB::transaction(function (): ?AudioRecording {
            $recording = AudioRecording::query()->with('argument.practiceSession.user')
                ->lockForUpdate()->find($this->recordingId);

            if ($recording === null || $recording->transcription_attempt_id !== $this->attemptId) {
                return null;
            }

            if ($recording->argument->practiceSession->user->status !== 'active') {
                $this->markFailed($recording, 'account_inactive', 'Tài khoản hiện không hoạt động.', true);

                return null;
            }

            $recording->transcription_status = 'processing';
            $recording->transcription_started_at = now();
            $recording->save();

            return $recording;
        });

        if ($recording === null) {
            return;
        }

        $disk = Storage::disk(config('media.audio_disk', 'local'));
        if (! $disk->exists($recording->storage_path)) {
            $this->failCurrent('audio_file_missing', 'Tệp âm thanh không còn tồn tại.', false);

            return;
        }

        $quotaError = $quota->consumeGeminiProviderCall();
        if ($quotaError !== null) {
            $retryable = $quotaError === 'application_project_rate_limit';
            $this->handleFailure(new TranscriptionProviderException(
                $quotaError,
                $retryable ? 'Hệ thống đang đạt giới hạn tần suất. Vui lòng thử lại sau.' : 'Hạn mức chuyển giọng nói của hệ thống hôm nay đã hết.',
                $retryable
            ));

            return;
        }

        AudioRecording::query()->whereKey($this->recordingId)
            ->where('transcription_attempt_id', $this->attemptId)
            ->increment('transcription_provider_calls');

        try {
            $transcript = $provider->transcribe($disk->path($recording->storage_path), $recording->mime_type);
        } catch (TranscriptionProviderException $exception) {
            $this->handleFailure($exception);

            return;
        }

        DB::transaction(function () use ($transcript): void {
            $recording = AudioRecording::query()->lockForUpdate()->find($this->recordingId);
            if ($recording === null || $recording->transcription_attempt_id !== $this->attemptId) {
                return;
            }
            $recording->transcription_status = 'completed';
            $recording->transcript = $transcript;
            $recording->transcription_error = null;
            $recording->transcription_error_code = null;
            $recording->transcription_retryable = false;
            $recording->transcription_finished_at = now();
            $recording->save();
        });
    }

    public function failed(?Throwable $exception): void
    {
        $this->failCurrent('transcription_job_failed', 'Tác vụ chuyển giọng nói đã dừng ngoài dự kiến.', true);
    }

    private function handleFailure(TranscriptionProviderException $exception): void
    {
        $calls = (int) AudioRecording::query()->whereKey($this->recordingId)
            ->where('transcription_attempt_id', $this->attemptId)
            ->value('transcription_provider_calls');

        if ($exception->retryable && $calls < 3) {
            $this->setPendingError($exception);
            $delay = $exception->retryAfterSeconds ?? ($calls <= 1 ? 30 : 120);
            $this->release(max(1, min($delay, 900)));

            return;
        }

        $this->failCurrent($exception->safeCode, $exception->getMessage(), $exception->retryable);
    }

    private function setPendingError(TranscriptionProviderException $exception): void
    {
        DB::transaction(function () use ($exception): void {
            $recording = AudioRecording::query()->lockForUpdate()->find($this->recordingId);
            if ($recording === null || $recording->transcription_attempt_id !== $this->attemptId) {
                return;
            }
            $recording->transcription_status = 'pending';
            $recording->transcription_error_code = $exception->safeCode;
            $recording->transcription_error = $exception->getMessage();
            $recording->transcription_retryable = true;
            $recording->save();
        });
    }

    private function failCurrent(string $code, string $message, bool $retryable): void
    {
        DB::transaction(function () use ($code, $message, $retryable): void {
            $recording = AudioRecording::query()->lockForUpdate()->find($this->recordingId);
            if ($recording === null || $recording->transcription_attempt_id !== $this->attemptId) {
                return;
            }
            $this->markFailed($recording, $code, $message, $retryable);
        });
    }

    private function markFailed(AudioRecording $recording, string $code, string $message, bool $retryable): void
    {
        $recording->transcription_status = 'failed';
        $recording->transcription_error_code = $code;
        $recording->transcription_error = $message;
        $recording->transcription_retryable = $retryable;
        $recording->transcription_finished_at = now();
        $recording->save();
    }
}
