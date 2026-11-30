<?php

namespace App\Services\Transcription;

use App\Jobs\TranscribeAudioRecording;
use App\Models\AudioRecording;
use App\Models\User;
use App\Services\AI\SharedAiQuotaService;
use App\Services\Audio\InspectAudioFileService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class RequestTranscriptionService
{
    public function __construct(
        private SharedAiQuotaService $quota,
        private InspectAudioFileService $inspector
    ) {}

    public function request(User $user, int $sessionId, int $recordingId): AudioRecording
    {
        $this->ensureQueueIsAtomic();
        $recording = $this->findOwned($user->id, $sessionId, $recordingId);

        if ($recording->transcription_status === 'completed') {
            return $recording;
        }

        $this->ensureEligible($recording);

        return DB::transaction(function () use ($user, $sessionId, $recordingId): AudioRecording {
            $recording = $this->ownedQuery($user->id, $sessionId, $recordingId)
                ->lockForUpdate()->firstOrFail();

            if ($recording->transcription_status === 'completed') {
                return $recording;
            }

            $active = in_array($recording->transcription_status, ['pending', 'processing'], true)
                && $recording->transcription_requested_at !== null
                && $recording->transcription_requested_at->gt(
                    now()->subSeconds(config('transcription.stuck_after_seconds'))
                );

            if ($active) {
                return $recording;
            }

            if ($recording->transcription_status === 'failed' && ! $this->canBeRequestedAgain($recording)) {
                throw ValidationException::withMessages([
                    'transcription' => $recording->transcription_error ?? 'Yêu cầu trước không thể thử lại.',
                ]);
            }

            if (! $this->quota->consumeUserTranscriptionRequest($user->id)) {
                throw ValidationException::withMessages([
                    'transcription' => 'Bạn đã sử dụng hết hạn mức chuyển giọng nói hôm nay.',
                ]);
            }

            $attemptId = Str::uuid()->toString();
            $recording->transcription_status = 'pending';
            $recording->transcript = null;
            $recording->transcription_error = null;
            $recording->transcription_error_code = null;
            $recording->transcription_retryable = false;
            $recording->transcription_requested_at = now();
            $recording->transcription_started_at = null;
            $recording->transcription_finished_at = null;
            $recording->transcription_attempt_id = $attemptId;
            $recording->transcription_provider_calls = 0;
            $recording->transcription_provider = 'gemini';
            $recording->transcription_model = config('services.gemini.model');
            $recording->save();

            Bus::dispatch(
                (new TranscribeAudioRecording($recording->id, $attemptId))
                    ->onConnection('database')->onQueue('transcription')->beforeCommit()
            );

            return $recording;
        });
    }

    private function canBeRequestedAgain(AudioRecording $recording): bool
    {
        if ($recording->transcription_retryable) {
            return true;
        }

        return in_array($recording->transcription_error_code, [
            'provider_not_configured',
            'provider_authentication_error',
        ], true);
    }

    public function findOwned(int $userId, int $sessionId, int $recordingId): AudioRecording
    {
        return $this->ownedQuery($userId, $sessionId, $recordingId)->firstOrFail();
    }

    private function ownedQuery(int $userId, int $sessionId, int $recordingId): Builder
    {
        return AudioRecording::query()->whereKey($recordingId)
            ->whereHas('argument.practiceSession', fn (Builder $query) => $query
                ->whereKey($sessionId)->where('user_id', $userId));
    }

    private function ensureEligible(AudioRecording $recording): void
    {
        $disk = Storage::disk(config('media.audio_disk', 'local'));

        if (! $disk->exists($recording->storage_path)) {
            throw ValidationException::withMessages(['transcription' => 'Tệp âm thanh không còn tồn tại.']);
        }

        if ($disk->size($recording->storage_path) > config('transcription.max_payload_file_bytes')) {
            throw ValidationException::withMessages(['transcription' => 'Tệp âm thanh vượt quá giới hạn 10 MB để chuyển đổi.']);
        }

        $duration = $recording->duration_seconds;

        if ($duration === null) {
            $metadata = $this->inspector->inspect($disk->path($recording->storage_path));
            $duration = $metadata['duration_seconds'];
            if ($duration !== null) {
                $recording->duration_seconds = $duration;
                $recording->save();
            }
        }

        if ($duration === null) {
            throw ValidationException::withMessages(['transcription' => 'Không xác định được thời lượng bản ghi âm.']);
        }

        if ((float) $duration > config('transcription.max_duration_seconds')) {
            throw ValidationException::withMessages(['transcription' => 'Bản ghi âm vượt quá thời lượng tối đa 15 phút.']);
        }
    }

    private function ensureQueueIsAtomic(): void
    {
        $queueConnection = config('queue.connections.database.connection')
            ?? config('database.default');

        if (
            config('queue.connections.database.driver') !== 'database'
            || $queueConnection !== config('database.default')
        ) {
            throw new RuntimeException(
                'Hàng đợi transcription phải dùng cùng kết nối cơ sở dữ liệu.'
            );
        }
    }
}
