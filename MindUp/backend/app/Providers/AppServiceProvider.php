<?php

namespace App\Providers;

use App\Models\User;
use App\Services\AI\FeedbackProvider;
use App\Services\AI\GeminiFeedbackProvider;
use App\Services\Transcription\GeminiTranscriptionProvider;
use App\Services\Transcription\TranscriptionProvider;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(
            TranscriptionProvider::class,
            GeminiTranscriptionProvider::class
        );
        $this->app->bind(FeedbackProvider::class, GeminiFeedbackProvider::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
        ResetPassword::createUrlUsing(function (
            User $user,
            string $token
        ): string {
            $query = http_build_query([
                'token' => $token,
                'email' => $user->getEmailForPasswordReset(),
            ], '', '&', PHP_QUERY_RFC3986);

            return rtrim(config('app.frontend_url'), '/')
                .'/reset-password?'.$query;
        });
    }
}
