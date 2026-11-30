<?php

namespace App\Services\Transcription;

interface TranscriptionProvider
{
    public function transcribe(string $path, string $mimeType): string;
}
