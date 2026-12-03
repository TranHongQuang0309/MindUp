<?php

namespace App\Http\Requests\ArgumentStructure;

use App\Models\ArgumentStructure;
use Illuminate\Foundation\Http\FormRequest;

class UpdateArgumentStructureRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('name')) {
            $this->merge(['name' => trim((string) $this->input('name'))]);
        }
    }

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => [
                'sometimes', 'required', 'string', 'max:120',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (ArgumentStructure::query()
                        ->whereRaw('lower(name) = ?', [mb_strtolower((string) $value)])
                        ->whereKeyNot((int) $this->route('structureId'))
                        ->exists()) {
                        $fail('Tên cấu trúc đã tồn tại.');
                    }
                },
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'steps' => ['sometimes', 'array', 'min:1', 'max:10'],
            'steps.*.title' => ['required', 'string', 'not_regex:/^\s*$/u', 'max:150'],
            'steps.*.prompt' => ['required', 'string', 'not_regex:/^\s*$/u', 'max:1000'],
            'steps.*.id' => ['prohibited'],
            'steps.*.position' => ['prohibited'],
            'status' => ['prohibited'],
            'created_by' => ['prohibited'],
        ];
    }
}
