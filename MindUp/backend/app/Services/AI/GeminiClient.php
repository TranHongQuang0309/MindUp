<?php

namespace App\Services\AI;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

class GeminiClient
{
    /**
     * @param  array<int, array<string, mixed>>  $parts
     * @param  array<string, mixed>  $generationConfig
     */
    public function generateText(
        array $parts,
        array $generationConfig = [],
        int $connectTimeout = 10,
        int $timeout = 120
    ): string {
        $apiKey = config('services.gemini.api_key');
        $model = config('services.gemini.model');
        $baseUrl = rtrim((string) config('services.gemini.base_url'), '/');

        if (! is_string($apiKey) || $apiKey === '' || ! is_string($model) || $model === '') {
            throw new GeminiClientException('provider_not_configured', 'Dịch vụ AI chưa được cấu hình.', false);
        }

        try {
            $response = Http::acceptJson()->withHeaders(['x-goog-api-key' => $apiKey])
                ->connectTimeout($connectTimeout)->timeout($timeout)
                ->post("$baseUrl/models/$model:generateContent", [
                    'contents' => [['role' => 'user', 'parts' => $parts]],
                    'generationConfig' => $generationConfig,
                ]);
        } catch (ConnectionException) {
            throw new GeminiClientException('provider_network_error', 'Không thể kết nối dịch vụ AI.', true);
        }

        if (! $response->successful()) {
            throw $this->httpException($response);
        }

        $data = $response->json();
        if (! is_array($data)) {
            throw new GeminiClientException('invalid_provider_response', 'Dịch vụ AI trả về dữ liệu không hợp lệ.', true);
        }
        if (isset($data['promptFeedback']['blockReason'])) {
            throw new GeminiClientException('provider_content_blocked', 'Nội dung không thể được xử lý.', false);
        }

        $candidate = $data['candidates'][0] ?? null;
        $finishReason = is_array($candidate) ? ($candidate['finishReason'] ?? null) : null;
        if (! is_array($candidate) || $finishReason !== 'STOP') {
            $blocked = in_array($finishReason, ['SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT'], true);
            throw new GeminiClientException(
                $blocked ? 'provider_content_blocked' : 'incomplete_provider_response',
                $blocked ? 'Nội dung không thể được xử lý.' : 'Dịch vụ AI chưa hoàn tất phản hồi.',
                ! $blocked
            );
        }

        $parts = $candidate['content']['parts'] ?? [];
        $text = collect(is_array($parts) ? $parts : [])->pluck('text')
            ->filter(fn ($value) => is_string($value))->implode('');
        if (trim($text) === '') {
            throw new GeminiClientException('empty_provider_response', 'Dịch vụ AI trả về nội dung rỗng.', true);
        }

        return trim($text);
    }

    private function httpException(Response $response): GeminiClientException
    {
        $status = $response->status();
        $reason = (string) $response->json('error.status', '');
        $message = strtolower((string) $response->json('error.message', ''));
        $retryAfter = $response->header('Retry-After');
        $retryAfterSeconds = is_numeric($retryAfter) ? (int) $retryAfter : null;

        if ($status === 429) {
            $daily = str_contains($message, 'per day') || str_contains($message, 'daily');

            return new GeminiClientException(
                $daily ? 'provider_daily_quota' : 'provider_rate_limited',
                $daily ? 'Hạn mức AI trong ngày đã hết.' : 'Dịch vụ AI đang giới hạn tần suất.',
                ! $daily,
                $retryAfterSeconds
            );
        }
        if ($status >= 500) {
            return new GeminiClientException('provider_unavailable', 'Dịch vụ AI tạm thời không khả dụng.', true, $retryAfterSeconds);
        }
        $authenticationError = in_array($status, [401, 403], true)
            || in_array($reason, ['API_KEY_INVALID', 'PERMISSION_DENIED'], true);

        return new GeminiClientException(
            $authenticationError ? 'provider_authentication_error' : 'provider_request_rejected',
            $authenticationError ? 'Dịch vụ AI chưa được cấp quyền hợp lệ.' : 'Yêu cầu AI bị từ chối.',
            false
        );
    }
}
