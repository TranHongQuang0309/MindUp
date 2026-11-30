<?php

namespace App\Services\AI;

interface FeedbackProvider
{
    /** @return array<int, string> */
    public function generateQuestions(string $input): array;
}
