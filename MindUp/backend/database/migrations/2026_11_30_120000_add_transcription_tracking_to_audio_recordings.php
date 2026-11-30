<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('audio_recordings', function (Blueprint $table): void {
            $table->timestampTz('transcription_requested_at')->nullable();
            $table->timestampTz('transcription_started_at')->nullable();
            $table->timestampTz('transcription_finished_at')->nullable();
            $table->uuid('transcription_attempt_id')->nullable()->index();
            $table->unsignedSmallInteger('transcription_provider_calls')->default(0);
            $table->string('transcription_provider', 50)->nullable();
            $table->string('transcription_model', 100)->nullable();
            $table->string('transcription_error_code', 50)->nullable();
            $table->boolean('transcription_retryable')->default(false);
        });

        Schema::create('ai_usage_counters', function (Blueprint $table): void {
            $table->id();
            $table->string('scope', 100);
            $table->timestampTz('window_started_at');
            $table->unsignedInteger('usage_count')->default(0);
            $table->timestampsTz();
            $table->unique(['scope', 'window_started_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_usage_counters');

        Schema::table('audio_recordings', function (Blueprint $table): void {
            $table->dropIndex(['transcription_attempt_id']);
            $table->dropColumn([
                'transcription_requested_at',
                'transcription_started_at',
                'transcription_finished_at',
                'transcription_attempt_id',
                'transcription_provider_calls',
                'transcription_provider',
                'transcription_model',
                'transcription_error_code',
                'transcription_retryable',
            ]);
        });
    }
};
