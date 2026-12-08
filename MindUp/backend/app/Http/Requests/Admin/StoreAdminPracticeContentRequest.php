<?php

namespace App\Http\Requests\Admin;

use App\Support\PracticeContentQualityConfirmation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAdminPracticeContentRequest extends FormRequest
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
                    ->where('scope', 'shared'),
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
        return [
            'title.required' => 'Vui lòng nhập tiêu đề nội dung luyện tập.',
            'title.min' => 'Tiêu đề phải có ít nhất 20 ký tự.',
            'title.max' => 'Tiêu đề không được vượt quá 150 ký tự.',
            'title.unique' => 'Đã có nội dung dùng chung sử dụng tiêu đề này.',
            'description.required' => 'Vui lòng nhập mô tả bối cảnh.',
            'description.min' => 'Mô tả bối cảnh phải có ít nhất 100 ký tự.',
            'description.max' => 'Mô tả bối cảnh không được vượt quá 600 ký tự.',
            'description.not_regex' => 'Hãy quản lý nguồn tham khảo riêng, không đặt URL trong mô tả.',
            'guidance.required' => 'Vui lòng nhập gợi ý tìm hiểu.',
            'guidance.max' => 'Gợi ý không được vượt quá 5.000 ký tự.',
            'guidance.not_regex' => 'Hãy quản lý nguồn tham khảo riêng, không đặt URL trong gợi ý.',
            'topic_ids.required' => 'Vui lòng chọn ít nhất một chủ đề.',
            'topic_ids.min' => 'Vui lòng chọn ít nhất một chủ đề.',
            'topic_ids.max' => 'Mỗi nội dung chỉ được chọn tối đa 3 chủ đề.',
            'topic_ids.*.exists' => 'Chủ đề đã chọn không tồn tại hoặc không còn hoạt động.',
            'argument_structure_id.required' => 'Vui lòng chọn một cấu trúc lập luận.',
            'argument_structure_id.exists' => 'Cấu trúc lập luận không tồn tại hoặc không còn hoạt động.',
            ...PracticeContentQualityConfirmation::messages(),
            'created_by.prohibited' => 'Không được tự chỉ định người tạo nội dung.',
            'scope.prohibited' => 'Không được tự chỉ định phạm vi nội dung.',
            'status.prohibited' => 'Không được tự chỉ định trạng thái khi tạo nội dung.',
        ];
    }
}
