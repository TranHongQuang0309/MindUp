<?php

namespace App\Http\Resources;

use App\Models\ArgumentVersion;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ArgumentVersion
 */
class ArgumentVersionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'version_number' => $this->version_number,
            'body_snapshot' => $this->body_snapshot,
            'audio_recording_id' => $this->audio_recording_id,
            'creator' => [
                'id' => $this->argument->practiceSession->user->id,
                'full_name' => $this->argument->practiceSession->user->full_name,
            ],
            'created_at' => $this->created_at->toISOString(),
        ];
    }
}
