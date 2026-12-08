<?php

namespace App\Http\Requests\Admin;

use App\Models\PracticeContent;
use App\Support\PracticeContentQualityConfirmation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAdminPracticeContentStatusRequest extends FormRequest
{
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
            'status' => ['required', 'string', Rule::in(['available', 'unavailable'])],
            ...PracticeContentQualityConfirmation::rules(
                $this->input('status') === 'available'
            ),
            'created_by' => ['prohibited'],
            'scope' => ['prohibited'],
            'title' => ['prohibited'],
            'description' => ['prohibited'],
            'guidance' => ['prohibited'],
            'topic_ids' => ['prohibited'],
            'topics' => ['prohibited'],
            'argument_structure_id' => ['prohibited'],
            'argument_structure' => ['prohibited'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'status.required' => 'Vui lòng cung cấp trạng thái.',
            'status.in' => 'Trạng thái chỉ được là available hoặc unavailable.',
            ...PracticeContentQualityConfirmation::messages(),
        ];
    }
}
