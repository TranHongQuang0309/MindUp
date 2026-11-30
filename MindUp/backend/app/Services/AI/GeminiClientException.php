<?php

namespace App\Services\AI;

use RuntimeException;

class GeminiClientException extends RuntimeException
{
    public function __construct(
        public readonly string $safeCode,
        string $message,
        public readonly bool $retryable,
        public readonly ?int $retryAfterSeconds = null
    ) {
        parent::__construct($message);
    }
}
