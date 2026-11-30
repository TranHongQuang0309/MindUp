<?php

namespace App\Http\Requests\Note;

use Illuminate\Foundation\Http\FormRequest;

class UpdateNoteRequest extends FormRequest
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
            'body' => ['required', 'string', 'max:10000'],
            'practice_session_id' => ['prohibited'],
            'user_id' => ['prohibited'],
        ];
    }
}
