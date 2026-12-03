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
            'creator' => [
                'id' => $this->creator->id,
                'full_name' => $this->creator->full_name,
            ],
            'title' => $this->title,
            'description' => $this->description,
            'guidance' => $this->guidance,
            'scope' => $this->scope,
            'status' => $this->status,
            'topics' => TopicResource::collection($this->whenLoaded('topics')),
            'argument_structure' => ArgumentStructureResource::make(
                $this->whenLoaded('argumentStructure')
            ),
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
