<?php

namespace App\Http\Requests\Topic;

use App\Models\Topic;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class UpdateTopicRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('name')) {
            $this->merge([
                'name' => trim((string) $this->input('name')),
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
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $slug = Str::slug((string) $value);

                    if ($slug === '') {
                        $fail('Tên chủ đề phải chứa chữ hoặc số hợp lệ.');

                        return;
                    }

                    if (Topic::query()
                        ->where('slug', $slug)
                        ->whereKeyNot((int) $this->route('topicId'))
                        ->exists()) {
                        $fail('Tên chủ đề đã tồn tại.');
                    }
                },
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'slug' => ['prohibited'],
            'status' => ['prohibited'],
            'created_by' => ['prohibited'],
        ];
    }
}
