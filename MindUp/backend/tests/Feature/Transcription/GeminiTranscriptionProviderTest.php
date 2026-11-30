<?php

namespace Tests\Feature\Transcription;

use App\Services\Transcription\GeminiTranscriptionProvider;
use App\Services\Transcription\TranscriptionProviderException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GeminiTranscriptionProviderTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Storage::disk('local')->put('test.mp3', 'audio bytes');
        config([
            'services.gemini.api_key' => 'test-key-not-a-secret',
            'services.gemini.model' => 'test-model',
            'services.gemini.base_url' => 'https://generativelanguage.googleapis.com/v1beta',
        ]);
    }

    public function test_success_requires_stop_finish_reason_and_non_empty_text(): void
    {
        Http::fake(['*' => Http::response([
            'candidates' => [[
                'finishReason' => 'STOP',
                'content' => ['parts' => [['text' => '  Xin chào MindUp.  ']]],
            ]],
        ])]);

        $transcript = app(GeminiTranscriptionProvider::class)->transcribe(
            Storage::disk('local')->path('test.mp3'),
            'audio/mpeg'
        );

        $this->assertSame('Xin chào MindUp.', $transcript);
        Http::assertSent(function ($request): bool {
            $this->assertSame('test-key-not-a-secret', $request->header('x-goog-api-key')[0]);
            $this->assertSame('audio/mpeg', $request['contents'][0]['parts'][1]['inline_data']['mime_type']);
            $this->assertStringContainsString('Không tóm tắt', $request['contents'][0]['parts'][0]['text']);

            return true;
        });
    }

    public function test_http_200_malformed_blocked_and_empty_responses_fail_safely(): void
    {
        Http::fakeSequence()
            ->push('not-json', 200)
            ->push(['promptFeedback' => ['blockReason' => 'SAFETY']], 200)
            ->push(['candidates' => [['finishReason' => 'STOP', 'content' => ['parts' => [['text' => '   ']]]]]], 200)
            ->push(['candidates' => [['finishReason' => 'MAX_TOKENS']]], 200);

        $cases = [
            ['invalid_provider_response', true],
            ['provider_content_blocked', false],
            ['no_speech_detected', false],
            ['incomplete_provider_response', true],
        ];

        foreach ($cases as [$code, $retryable]) {
            try {
                app(GeminiTranscriptionProvider::class)->transcribe(
                    Storage::disk('local')->path('test.mp3'),
                    'audio/mpeg'
                );
                $this->fail("Expected provider error $code");
            } catch (TranscriptionProviderException $exception) {
                $this->assertSame($code, $exception->safeCode);
                $this->assertSame($retryable, $exception->retryable);
            }
        }
    }

    public function test_provider_http_errors_are_classified_without_raw_payloads(): void
    {
        Http::fakeSequence()
            ->push(['error' => ['message' => 'Quota per minute exceeded']], 429)
            ->push(['error' => ['message' => 'Requests per day exceeded']], 429)
            ->push(['error' => ['message' => 'internal secret detail']], 500)
            ->push(['error' => ['status' => 'PERMISSION_DENIED']], 403)
            ->push(['error' => ['message' => 'invalid request']], 400);

        $cases = [
            [429, ['error' => ['message' => 'Quota per minute exceeded']], 'provider_rate_limited', true],
            [429, ['error' => ['message' => 'Requests per day exceeded']], 'provider_daily_quota', false],
            [500, ['error' => ['message' => 'internal secret detail']], 'provider_unavailable', true],
            [403, ['error' => ['status' => 'PERMISSION_DENIED']], 'provider_authentication_error', false],
            [400, ['error' => ['message' => 'invalid request']], 'provider_request_rejected', false],
        ];

        foreach ($cases as [$status, $body, $code, $retryable]) {
            try {
                app(GeminiTranscriptionProvider::class)->transcribe(
                    Storage::disk('local')->path('test.mp3'),
                    'audio/mpeg'
                );
                $this->fail("Expected provider error $code");
            } catch (TranscriptionProviderException $exception) {
                $this->assertSame($code, $exception->safeCode);
                $this->assertSame($retryable, $exception->retryable);
                $this->assertStringNotContainsString('secret detail', $exception->getMessage());
            }
        }
    }

    public function test_connection_failure_is_retryable_without_exposing_raw_error(): void
    {
        Http::fake(fn () => Http::failedConnection('simulated connection failure'));

        try {
            app(GeminiTranscriptionProvider::class)->transcribe(
                Storage::disk('local')->path('test.mp3'),
                'audio/mpeg'
            );
            $this->fail('Expected provider connection failure.');
        } catch (TranscriptionProviderException $exception) {
            $this->assertSame('provider_network_error', $exception->safeCode);
            $this->assertTrue($exception->retryable);
            $this->assertStringNotContainsString('simulated connection failure', $exception->getMessage());
        }
    }
}
