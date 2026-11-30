<?php

namespace App\Services\Transcription;

use App\Services\AI\GeminiClient;
use App\Services\AI\GeminiClientException;
use RuntimeException;

class GeminiTranscriptionProvider implements TranscriptionProvider
{
    public function __construct(private readonly GeminiClient $client) {}

    public function transcribe(string $path, string $mimeType): string
    {
        $contents = file_get_contents($path);

        if ($contents === false) {
            throw new RuntimeException('Không thể đọc tệp âm thanh nội bộ.');
        }

        try {
            return $this->client->generateText([
                ['text' => 'Chép lại chính xác toàn bộ lời nói trong tệp âm thanh. Không tóm tắt, không giải thích, không bổ sung nội dung. Chỉ trả về bản chép lời thuần văn bản.'],
                ['inline_data' => ['mime_type' => $mimeType, 'data' => base64_encode($contents)]],
            ], ['temperature' => 0]);
        } catch (GeminiClientException $exception) {
            $empty = $exception->safeCode === 'empty_provider_response';
            throw new TranscriptionProviderException(
                $empty ? 'no_speech_detected' : $exception->safeCode,
                $empty ? 'Không phát hiện lời nói trong bản ghi âm.' : $exception->getMessage(),
                $empty ? false : $exception->retryable,
                $exception->retryAfterSeconds
            );
        }
    }
}
