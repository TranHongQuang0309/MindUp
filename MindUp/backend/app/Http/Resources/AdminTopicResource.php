<?php

namespace App\Http\Resources;

use App\Models\Topic;
use Illuminate\Http\Request;

/**
 * @mixin Topic
 */
class AdminTopicResource extends TopicResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'created_by' => $this->created_by,
            'creator' => [
                'id' => $this->creator->id,
                'full_name' => $this->creator->full_name,
            ],
        ];
    }
}
