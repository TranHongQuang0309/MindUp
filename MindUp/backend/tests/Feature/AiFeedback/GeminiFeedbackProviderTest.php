<?php

namespace Tests\Feature\AiFeedback;

use App\Services\AI\GeminiClientException;
use App\Services\AI\GeminiFeedbackProvider;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GeminiFeedbackProviderTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        config(['services.gemini.api_key' => 'test-key', 'services.gemini.model' => 'test-model']);
    }

    public function test_provider_requests_and_validates_exactly_three_structured_questions(): void
    {
        Http::fake(['*' => Http::response(['candidates' => [[
            'finishReason' => 'STOP',
            'content' => ['parts' => [['text' => json_encode(['questions' => ['Câu một?', 'Câu hai?', 'Câu ba?']])]]],
        ]]])]);

        $questions = app(GeminiFeedbackProvider::class)->generateQuestions('Bài lập luận');
        $this->assertCount(3, $questions);
        Http::assertSent(function ($request): bool {
            $this->assertSame('application/json', $request['generationConfig']['responseMimeType']);
            $this->assertSame(3, $request['generationConfig']['responseJsonSchema']['properties']['questions']['minItems']);
            $this->assertStringContainsString('không chấm điểm', mb_strtolower($request['contents'][0]['parts'][0]['text']));

            return true;
        });
    }

    public function test_invalid_json_or_wrong_question_count_fails_safely(): void
    {
        Http::fakeSequence()
            ->push(['candidates' => [['finishReason' => 'STOP', 'content' => ['parts' => [['text' => 'not-json']]]]]])
            ->push(['candidates' => [['finishReason' => 'STOP', 'content' => ['parts' => [['text' => '{"questions":["Một?"]}']]]]]]);

        foreach ([1, 2] as $attempt) {
            try {
                app(GeminiFeedbackProvider::class)->generateQuestions('Bài lập luận');
                $this->fail("Expected invalid response $attempt");
            } catch (GeminiClientException $exception) {
                $this->assertSame('invalid_feedback_response', $exception->safeCode);
                $this->assertTrue($exception->retryable);
            }
        }
    }
}
