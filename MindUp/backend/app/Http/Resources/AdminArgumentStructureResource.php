<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class AdminArgumentStructureResource extends ArgumentStructureResource
{
    /** @return array<string, mixed> */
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
