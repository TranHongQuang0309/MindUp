<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE ai_feedbacks ALTER COLUMN response_text DROP NOT NULL');
        DB::statement('ALTER TABLE ai_feedbacks ALTER COLUMN responded_at DROP NOT NULL');

        Schema::table('ai_feedbacks', function (Blueprint $table): void {
            $table->foreignId('argument_version_id')->nullable()->after('argument_id')
                ->constrained('argument_versions')->cascadeOnDelete();
            $table->string('status', 20)->default('pending')->index();
            $table->jsonb('questions')->nullable();
            $table->string('input_source', 20)->default('body_snapshot');
            $table->uuid('attempt_id')->nullable()->index();
            $table->unsignedSmallInteger('provider_calls')->default(0);
            $table->string('provider', 30)->nullable();
            $table->string('model', 100)->nullable();
            $table->string('error_code', 80)->nullable();
            $table->text('error_message')->nullable();
            $table->boolean('retryable')->default(false);
            $table->timestampTz('started_at')->nullable();
            $table->timestampTz('finished_at')->nullable();
            $table->unique('argument_version_id');
        });

        DB::statement("ALTER TABLE ai_feedbacks ADD CONSTRAINT ai_feedbacks_status_check CHECK (status IN ('pending', 'processing', 'completed', 'failed'))");
        DB::statement("ALTER TABLE ai_feedbacks ADD CONSTRAINT ai_feedbacks_source_check CHECK (input_source IN ('body_snapshot', 'audio_transcript'))");
    }

    public function down(): void
    {
        Schema::table('ai_feedbacks', function (Blueprint $table): void {
            $table->dropUnique(['argument_version_id']);
            $table->dropConstrainedForeignId('argument_version_id');
            $table->dropColumn([
                'status', 'questions', 'input_source', 'attempt_id', 'provider_calls',
                'provider', 'model', 'error_code', 'error_message', 'retryable',
                'started_at', 'finished_at',
            ]);
        });

        DB::statement('ALTER TABLE ai_feedbacks ALTER COLUMN response_text SET NOT NULL');
        DB::statement('ALTER TABLE ai_feedbacks ALTER COLUMN responded_at SET NOT NULL');
    }
};
