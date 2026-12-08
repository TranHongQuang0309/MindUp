<?php

namespace App\Http\Requests\Admin;

use App\Models\PracticeContent;
use App\Support\PracticeContentQualityConfirmation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminPracticeContentRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'title' => trim((string) $this->input('title')),
            'description' => trim((string) $this->input('description')),
            'guidance' => trim((string) $this->input('guidance')),
        ]);
    }

    public function authorize(): bool
    {
        abort_unless(
            PracticeContent::query()
                ->where('scope', 'shared')
                ->whereKey($this->route('contentId'))
                ->exists(),
            404
        );

        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => [
                'required',
                'string',
                'min:20',
                'max:150',
                Rule::unique('practice_contents', 'title')
                    ->where('scope', 'shared')
                    ->ignore($this->route('contentId')),
            ],
            'description' => [
                'required',
                'string',
                'min:100',
                'max:600',
                'not_regex:/https?:\/\/|www\./iu',
            ],
            'guidance' => [
                'required',
                'string',
                'max:5000',
                'not_regex:/https?:\/\/|www\./iu',
            ],
            'topic_ids' => ['required', 'array', 'min:1', 'max:3'],
            'topic_ids.*' => [
                'integer',
                'distinct',
                Rule::exists('topics', 'id')->where('status', 'active'),
            ],
            'argument_structure_id' => [
                'required',
                'integer',
                Rule::exists('argument_structures', 'id')->where('status', 'active'),
            ],
            ...PracticeContentQualityConfirmation::rules(),
            'created_by' => ['prohibited'],
            'scope' => ['prohibited'],
            'status' => ['prohibited'],
            'topics' => ['prohibited'],
            'argument_structure' => ['prohibited'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return (new StoreAdminPracticeContentRequest)->messages();
    }
}
