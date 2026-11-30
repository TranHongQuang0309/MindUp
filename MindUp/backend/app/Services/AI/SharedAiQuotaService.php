<?php

namespace App\Services\AI;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class SharedAiQuotaService
{
    public function consumeUserTranscriptionRequest(int $userId): bool
    {
        $now = CarbonImmutable::now('Asia/Ho_Chi_Minh');

        return $this->consume(
            "user:$userId:transcription-request",
            $now->startOfDay()->utc(),
            config('transcription.user_daily_requests')
        );
    }

    public function consumeUserFeedbackRequest(int $userId): bool
    {
        $now = CarbonImmutable::now('Asia/Ho_Chi_Minh');

        return $this->consume(
            "user:$userId:ai-feedback-request",
            $now->startOfDay()->utc(),
            config('ai_feedback.user_daily_requests')
        );
    }

    public function consumeGeminiProviderCall(): ?string
    {
        $now = CarbonImmutable::now('America/Los_Angeles');

        return DB::transaction(function () use ($now): ?string {
            $daily = $this->lockedCounter(
                'project:gemini:daily',
                $now->startOfDay()->utc()
            );
            $minute = $this->lockedCounter(
                'project:gemini:rpm',
                $now->startOfMinute()->utc()
            );

            if ($daily->usage_count >= config('transcription.project_daily_calls')) {
                return 'application_project_daily_quota';
            }

            if ($minute->usage_count >= config('transcription.project_calls_per_minute')) {
                return 'application_project_rate_limit';
            }

            DB::table('ai_usage_counters')->whereIn('id', [$daily->id, $minute->id])
                ->increment('usage_count', 1, ['updated_at' => now()]);

            return null;
        });
    }

    private function consume(string $scope, CarbonImmutable $window, int $limit): bool
    {
        return DB::transaction(function () use ($scope, $window, $limit): bool {
            $counter = $this->lockedCounter($scope, $window);

            if ($counter === null || $counter->usage_count >= $limit) {
                return false;
            }

            DB::table('ai_usage_counters')
                ->where('id', $counter->id)
                ->update([
                    'usage_count' => $counter->usage_count + 1,
                    'updated_at' => now(),
                ]);

            return true;
        });
    }

    private function lockedCounter(string $scope, CarbonImmutable $window): object
    {
        DB::table('ai_usage_counters')->insertOrIgnore([
            'scope' => $scope,
            'window_started_at' => $window,
            'usage_count' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return DB::table('ai_usage_counters')
            ->where('scope', $scope)
            ->where('window_started_at', $window)
            ->lockForUpdate()
            ->firstOrFail();
    }
}
