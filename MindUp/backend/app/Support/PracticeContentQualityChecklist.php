<?php

namespace App\Support;

final class PracticeContentQualityChecklist
{
    /**
     * @var list<string>
     */
    public const ITEMS = [
        'title_is_neutral',
        'context_is_accurate',
        'guidance_supports_thinking',
        'classification_is_appropriate',
        'sources_are_verified',
        'language_and_rights_are_safe',
    ];

    /**
     * @return array<string, array<int, string>>
     */
    public static function rules(bool $required = true): array
    {
        $rules = [
            'quality_checklist' => [
                $required ? 'required' : 'sometimes',
                'array:'.implode(',', self::ITEMS),
            ],
        ];

        foreach (self::ITEMS as $item) {
            $rules["quality_checklist.$item"] = [
                $required ? 'required' : 'sometimes',
                'accepted',
            ];
        }

        return $rules;
    }

    /**
     * @return array<string, string>
     */
    public static function messages(): array
    {
        return [
            'quality_checklist.required' => 'Vui lòng hoàn thành checklist kiểm duyệt nội dung.',
            'quality_checklist.array' => 'Checklist kiểm duyệt nội dung không hợp lệ.',
            'quality_checklist.*.required' => 'Vui lòng xác nhận đầy đủ các tiêu chí kiểm duyệt.',
            'quality_checklist.*.accepted' => 'Vui lòng xác nhận đầy đủ các tiêu chí kiểm duyệt.',
        ];
    }
}
