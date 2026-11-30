<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AiFeedbackResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'argument_version_id' => $this->argument_version_id,
            'status' => $this->status,
            'input_source' => $this->input_source,
            'input_text' => $this->input_text,
            'questions' => $this->questions,
            'error' => $this->error_code === null ? null : [
                'code' => $this->error_code,
                'message' => $this->error_message,
                'retryable' => $this->retryable,
            ],
            'requested_at' => $this->requested_at?->toISOString(),
            'started_at' => $this->started_at?->toISOString(),
            'finished_at' => $this->finished_at?->toISOString(),
        ];
    }
}
