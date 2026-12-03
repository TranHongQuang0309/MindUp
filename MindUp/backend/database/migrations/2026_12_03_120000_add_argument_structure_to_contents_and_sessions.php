<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('practice_contents', function (Blueprint $table): void {
            $table->foreignId('argument_structure_id')
                ->nullable()
                ->after('guidance')
                ->constrained('argument_structures')
                ->restrictOnDelete();
        });

        Schema::table('practice_sessions', function (Blueprint $table): void {
            $table->jsonb('argument_structure_snapshot')
                ->nullable()
                ->after('content_guidance_snapshot');
        });
    }

    public function down(): void
    {
        Schema::table('practice_sessions', function (Blueprint $table): void {
            $table->dropColumn('argument_structure_snapshot');
        });
        Schema::table('practice_contents', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('argument_structure_id');
        });
    }
};
