<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('argument_structures', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('created_by')->constrained('users')->restrictOnDelete();
            $table->string('name', 120);
            $table->text('description')->nullable();
            $table->string('status', 20)->default('active');
            $table->timestampsTz();
            $table->index(['status', 'name']);
        });

        Schema::create('argument_structure_steps', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('argument_structure_id')
                ->constrained('argument_structures')
                ->cascadeOnDelete();
            $table->unsignedSmallInteger('position');
            $table->string('title', 150);
            $table->text('prompt');
            $table->unique(['argument_structure_id', 'position']);
        });

        DB::statement("ALTER TABLE argument_structures ADD CONSTRAINT argument_structures_status_check CHECK (status IN ('active', 'inactive'))");
        DB::statement("ALTER TABLE argument_structures ADD CONSTRAINT argument_structures_name_check CHECK (btrim(name) <> '')");
        DB::statement('CREATE UNIQUE INDEX argument_structures_lower_name_unique ON argument_structures (lower(name))');
        DB::statement('ALTER TABLE argument_structure_steps ADD CONSTRAINT argument_structure_steps_position_check CHECK (position BETWEEN 1 AND 10)');
        DB::statement("ALTER TABLE argument_structure_steps ADD CONSTRAINT argument_structure_steps_title_check CHECK (btrim(title) <> '')");
        DB::statement("ALTER TABLE argument_structure_steps ADD CONSTRAINT argument_structure_steps_prompt_check CHECK (btrim(prompt) <> '')");
    }

    public function down(): void
    {
        Schema::dropIfExists('argument_structure_steps');
        Schema::dropIfExists('argument_structures');
    }
};
