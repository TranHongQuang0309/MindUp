<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('topics', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('created_by')
                ->index()
                ->constrained('users')
                ->restrictOnDelete();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->text('description')->nullable();
            $table->string('status', 20)->default('active');
            $table->timestampsTz();
            $table->index(['status', 'name']);
        });

        DB::statement(
            "ALTER TABLE topics ADD CONSTRAINT topics_status_check CHECK (status IN ('active', 'inactive'))"
        );
        DB::statement(
            "ALTER TABLE topics ADD CONSTRAINT topics_name_check CHECK (btrim(name) <> '')"
        );
        DB::statement(
            'CREATE UNIQUE INDEX topics_lower_name_unique ON topics (lower(name))'
        );
    }

    public function down(): void
    {
        Schema::dropIfExists('topics');
    }
};
