<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexAdminPracticeContentRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('search')) {
            $this->merge([
                'search' => trim((string) $this->input('search')),
            ]);
        }
    }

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
            'search' => ['sometimes', 'string', 'max:255'],
            'status' => [
                'sometimes',
                'string',
                Rule::in(['available', 'unavailable']),
            ],
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
            'topic_ids' => ['sometimes', 'array', 'max:10'],
            'topic_ids.*' => [
                'integer',
                'distinct',
                Rule::exists('topics', 'id'),
            ],
        ];
    }
}
