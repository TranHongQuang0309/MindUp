<?php

namespace App\Http\Requests\ReferenceSource;

use Illuminate\Foundation\Http\FormRequest;

class UpdateReferenceSourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'revision' => ['required', 'integer', 'min:0'],
            'source_name' => ['required', 'string', 'max:255'],
            'url' => ['nullable', 'string', 'url:http,https', 'max:2048'],
            'citation' => ['nullable', 'string', 'max:10000'],
            'practice_session_id' => ['prohibited'],
            'user_id' => ['prohibited'],
        ];
    }
}
