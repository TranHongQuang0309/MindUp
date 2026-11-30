<?php

namespace App\Http\Requests\Note;

use Illuminate\Foundation\Http\FormRequest;

class DeleteNoteRequest extends FormRequest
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
