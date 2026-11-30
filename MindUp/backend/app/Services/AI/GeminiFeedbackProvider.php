<?php

namespace App\Services\AI;

class GeminiFeedbackProvider implements FeedbackProvider
{
    public function __construct(private readonly GeminiClient $client) {}

    public function generateQuestions(string $input): array
    {
        $prompt = <<<'PROMPT'
Bạn là trợ lý luyện tập lập luận. Dựa duy nhất trên bài lập luận bên dưới, hãy tạo đúng ba câu hỏi gợi mở bằng tiếng Việt để người viết tự xem xét luận điểm, bằng chứng hoặc giả định của mình. Không chấm điểm, không khen chê, không kết luận chất lượng, không viết lại, không viết tiếp và không đưa ra câu trả lời mẫu.

Bài lập luận:
PROMPT;

        $text = $this->client->generateText(
            [['text' => $prompt."\n".$input]],
            [
                'temperature' => 0.4,
                'responseMimeType' => 'application/json',
                'responseJsonSchema' => [
                    'type' => 'object',
                    'properties' => [
                        'questions' => [
                            'type' => 'array',
                            'minItems' => 3,
                            'maxItems' => 3,
                            'items' => ['type' => 'string'],
                        ],
                    ],
                    'required' => ['questions'],
                ],
            ],
            config('ai_feedback.connect_timeout_seconds'),
            config('ai_feedback.request_timeout_seconds')
        );

        $data = json_decode($text, true);
        $questions = is_array($data) ? ($data['questions'] ?? null) : null;
        if (! is_array($questions) || count($questions) !== 3) {
            throw new GeminiClientException('invalid_feedback_response', 'Dịch vụ AI trả về câu hỏi không hợp lệ.', true);
        }
        $questions = array_map(fn ($question) => is_string($question) ? trim($question) : '', $questions);
        if (collect($questions)->contains(fn ($question) => $question === '' || ! str_ends_with($question, '?'))
            || count(array_unique($questions)) !== 3) {
            throw new GeminiClientException('invalid_feedback_response', 'Dịch vụ AI trả về câu hỏi không hợp lệ.', true);
        }

        return $questions;
    }
}
