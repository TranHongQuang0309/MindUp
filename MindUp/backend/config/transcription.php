<?php

return [
    'provider' => 'gemini',
    'max_duration_seconds' => (int) env('TRANSCRIPTION_MAX_DURATION_SECONDS', 900),
    'max_payload_file_bytes' => (int) env('TRANSCRIPTION_MAX_FILE_BYTES', 10000000),
    'stuck_after_seconds' => (int) env('TRANSCRIPTION_STUCK_AFTER_SECONDS', 300),
    'user_daily_requests' => (int) env('TRANSCRIPTION_USER_DAILY_REQUESTS', 5),
    'project_daily_calls' => (int) env('GEMINI_PROJECT_DAILY_CALLS', 400),
    'project_calls_per_minute' => (int) env('GEMINI_PROJECT_CALLS_PER_MINUTE', 10),
];
