<?php

namespace App\Http\Requests\ReferenceSource;

use Illuminate\Foundation\Http\FormRequest;

class DeleteReferenceSourceRequest extends FormRequest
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
        ];
    }
}
