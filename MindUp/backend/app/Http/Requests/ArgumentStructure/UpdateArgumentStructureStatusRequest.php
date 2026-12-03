<?php

namespace App\Http\Requests\ArgumentStructure;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateArgumentStructureStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::in(['active', 'inactive'])],
            'name' => ['prohibited'],
            'description' => ['prohibited'],
            'steps' => ['prohibited'],
            'created_by' => ['prohibited'],
        ];
    }
}
