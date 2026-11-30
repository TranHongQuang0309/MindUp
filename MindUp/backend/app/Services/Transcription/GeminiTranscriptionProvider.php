<?php

namespace App\Services\Transcription;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class GeminiTranscriptionProvider implements TranscriptionProvider
{
    public function transcribe(string $path, string $mimeType): string
    {
        $apiKey = config('services.gemini.api_key');
        $model = config('services.gemini.model');
        $baseUrl = rtrim((string) config('services.gemini.base_url'), '/');

        if (! is_string($apiKey) || $apiKey === '' || ! is_string($model) || $model === '') {
            throw new TranscriptionProviderException(
                'provider_not_configured',
                'Dịch vụ chuyển giọng nói chưa được cấu hình.',
                false
            );
        }

        $contents = file_get_contents($path);

        if ($contents === false) {
            throw new RuntimeException('Không thể đọc tệp âm thanh nội bộ.');
        }

        try {
            $response = Http::acceptJson()
                ->withHeaders(['x-goog-api-key' => $apiKey])
                ->connectTimeout(10)
                ->timeout(120)
                ->post("$baseUrl/models/$model:generateContent", [
                    'contents' => [[
                        'role' => 'user',
                        'parts' => [
                            ['text' => 'Chép lại chính xác toàn bộ lời nói trong tệp âm thanh. Không tóm tắt, không giải thích, không bổ sung nội dung. Chỉ trả về bản chép lời thuần văn bản.'],
                            ['inline_data' => [
                                'mime_type' => $mimeType,
                                'data' => base64_encode($contents),
                            ]],
                        ],
                    ]],
                    'generationConfig' => ['temperature' => 0],
                ]);
        } catch (ConnectionException $exception) {
            throw new TranscriptionProviderException(
                'provider_network_error',
                'Không thể kết nối dịch vụ chuyển giọng nói.',
                true
            );
        }

        if (! $response->successful()) {
            throw $this->httpException($response);
        }

        $data = $response->json();

        if (! is_array($data)) {
            throw new TranscriptionProviderException(
                'invalid_provider_response',
                'Dịch vụ trả về dữ liệu không hợp lệ.',
                true
            );
        }

        if (isset($data['promptFeedback']['blockReason'])) {
            throw new TranscriptionProviderException(
                'provider_content_blocked',
                'Nội dung âm thanh không thể được xử lý.',
                false
            );
        }

        $candidate = $data['candidates'][0] ?? null;
        $finishReason = is_array($candidate) ? ($candidate['finishReason'] ?? null) : null;

        if (! is_array($candidate) || $finishReason !== 'STOP') {
            $blocked = in_array($finishReason, ['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT'], true);

            throw new TranscriptionProviderException(
                $blocked ? 'provider_content_blocked' : 'incomplete_provider_response',
                $blocked ? 'Nội dung âm thanh không thể được xử lý.' : 'Dịch vụ chưa hoàn tất bản chép lời.',
                ! $blocked
            );
        }

        $parts = $candidate['content']['parts'] ?? [];
        $transcript = collect(is_array($parts) ? $parts : [])
            ->pluck('text')
            ->filter(fn ($text) => is_string($text))
            ->implode('');

        if (trim($transcript) === '') {
            throw new TranscriptionProviderException(
                'no_speech_detected',
                'Không phát hiện lời nói trong bản ghi âm.',
                false
            );
        }

        return trim($transcript);
    }

    private function httpException(Response $response): TranscriptionProviderException
    {
        $status = $response->status();
        $reason = (string) $response->json('error.status', '');
        $message = strtolower((string) $response->json('error.message', ''));
        $retryAfter = $response->header('Retry-After');
        $retryAfterSeconds = is_numeric($retryAfter) ? (int) $retryAfter : null;

        if ($status === 429) {
            $daily = str_contains($message, 'per day') || str_contains($message, 'daily');

            return new TranscriptionProviderException(
                $daily ? 'provider_daily_quota' : 'provider_rate_limited',
                $daily ? 'Hạn mức chuyển giọng nói trong ngày đã hết.' : 'Dịch vụ đang giới hạn tần suất. Vui lòng thử lại sau.',
                ! $daily,
                $retryAfterSeconds
            );
        }

        if ($status >= 500) {
            return new TranscriptionProviderException(
                'provider_unavailable',
                'Dịch vụ chuyển giọng nói tạm thời không khả dụng.',
                true,
                $retryAfterSeconds
            );
        }

        $authenticationError = in_array($status, [401, 403], true)
            || in_array($reason, ['API_KEY_INVALID', 'PERMISSION_DENIED'], true);

        return new TranscriptionProviderException(
            $authenticationError ? 'provider_authentication_error' : 'provider_request_rejected',
            $authenticationError ? 'Dịch vụ chuyển giọng nói chưa được cấp quyền hợp lệ.' : 'Yêu cầu chuyển giọng nói bị từ chối.',
            false
        );
    }
}
