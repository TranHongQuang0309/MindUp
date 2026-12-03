<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('practice_content_topic', function (Blueprint $table): void {
            $table->foreignId('practice_content_id')
                ->constrained('practice_contents')
                ->cascadeOnDelete();
            $table->foreignId('topic_id')
                ->constrained('topics')
                ->restrictOnDelete();
            $table->primary(['practice_content_id', 'topic_id']);
            $table->index(['topic_id', 'practice_content_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('practice_content_topic');
    }
};
