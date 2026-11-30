<?php

return [
    'queue' => env('AI_FEEDBACK_QUEUE', 'ai-feedback'),
    'user_daily_requests' => (int) env('AI_FEEDBACK_USER_DAILY_REQUESTS', 5),
    'stuck_after_seconds' => (int) env('AI_FEEDBACK_STUCK_AFTER_SECONDS', 300),
    'connect_timeout_seconds' => (int) env('AI_FEEDBACK_CONNECT_TIMEOUT_SECONDS', 10),
    'request_timeout_seconds' => (int) env('AI_FEEDBACK_REQUEST_TIMEOUT_SECONDS', 120),
    'job_timeout_seconds' => (int) env('AI_FEEDBACK_JOB_TIMEOUT_SECONDS', 150),
];
