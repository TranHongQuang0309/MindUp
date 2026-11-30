<?php

namespace App\Services\Transcription;

use RuntimeException;

class TranscriptionProviderException extends RuntimeException
{
    public function __construct(
        public readonly string $safeCode,
        string $safeMessage,
        public readonly bool $retryable,
        public readonly ?int $retryAfterSeconds = null
    ) {
        parent::__construct($safeMessage);
    }
}
