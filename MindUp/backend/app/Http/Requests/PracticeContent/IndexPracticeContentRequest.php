<?php

namespace App\Http\Requests\PracticeContent;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexPracticeContentRequest extends FormRequest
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
            'page' => ['sometimes', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:50'],
            'topic_ids' => ['sometimes', 'array', 'max:10'],
            'topic_ids.*' => [
                'integer',
                'distinct',
                Rule::exists('topics', 'id')->where('status', 'active'),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'page.integer' => 'Số trang phải là số nguyên.',
            'page.min' => 'Số trang phải từ 1 trở lên.',
            'per_page.integer' => 'Số nội dung mỗi trang phải là số nguyên.',
            'per_page.min' => 'Mỗi trang phải có ít nhất 1 nội dung.',
            'per_page.max' => 'Mỗi trang không được vượt quá 50 nội dung.',
            'topic_ids.array' => 'Danh sách chủ đề không hợp lệ.',
            'topic_ids.max' => 'Chỉ được lọc tối đa 10 chủ đề cùng lúc.',
            'topic_ids.*.exists' => 'Chủ đề đã chọn không tồn tại hoặc không còn hoạt động.',
        ];
    }
}
