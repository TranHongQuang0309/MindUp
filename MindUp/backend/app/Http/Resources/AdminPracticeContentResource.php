<?php

namespace App\Http\Resources;

use App\Models\PracticeContent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PracticeContent
 */
class AdminPracticeContentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'created_by' => $this->created_by,
            'title' => $this->title,
            'description' => $this->description,
            'guidance' => $this->guidance,
            'scope' => $this->scope,
            'status' => $this->status,
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
