<?php

namespace App\Http\Resources;

use App\Models\AudioRecording;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin AudioRecording
 */
class AudioRecordingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'argument_id' => $this->argument_id,
            'mime_type' => $this->mime_type,
            'size_bytes' => $this->size_bytes,
            'duration_seconds' => $this->duration_seconds,
            'transcription_status' => $this->transcription_status,
            'transcript' => $this->transcript,
            'transcription_error' => $this->transcription_error_code === null
                ? null
                : [
                    'code' => $this->transcription_error_code,
                    'message' => $this->transcription_error,
                    'retryable' => $this->transcription_retryable,
                ],
            'requested_at' => $this->transcription_requested_at?->toISOString(),
            'started_at' => $this->transcription_started_at?->toISOString(),
            'finished_at' => $this->transcription_finished_at?->toISOString(),
            'referenced_by_versions' => $this->whenLoaded(
                'argumentVersions',
                fn () => $this->argumentVersions
                    ->map(fn ($version) => [
                        'id' => $version->id,
                        'version_number' => $version->version_number,
                    ])
                    ->values()
                    ->all()
            ),
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
