<?php

namespace App\Support;

final class PracticeContentQualityConfirmation
{
    /**
     * @return array<string, array<int, string>>
     */
    public static function rules(bool $required = true): array
    {
        return [
            'quality_confirmed' => [
                $required ? 'required' : 'sometimes',
                'accepted',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function messages(): array
    {
        return [
            'quality_confirmed.required' => 'Vui lòng xác nhận nội dung đã đáp ứng đầy đủ checklist kiểm duyệt.',
            'quality_confirmed.accepted' => 'Vui lòng xác nhận nội dung đã đáp ứng đầy đủ checklist kiểm duyệt.',
        ];
    }
}
