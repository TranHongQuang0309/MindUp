<?php

namespace Tests\Feature\Foundation;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class TestingDatabaseIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_migrations_run_only_on_the_isolated_testing_database(): void
    {
        $identity = DB::selectOne(
            'select current_database() as database, current_user as role'
        );

        $this->assertSame('mindup_testing', $identity->database);
        $this->assertSame('mindup_testing', $identity->role);

        $this->assertTrue(Schema::hasTable('users'));
        $this->assertTrue(Schema::hasTable('practice_contents'));
        $this->assertTrue(Schema::hasTable('practice_sessions'));
        $this->assertTrue(Schema::hasTable('arguments'));
        $this->assertTrue(Schema::hasTable('audio_recordings'));
        $this->assertTrue(Schema::hasTable('argument_versions'));
        $this->assertTrue(Schema::hasTable('notes'));
        $this->assertTrue(Schema::hasTable('reference_sources'));
        $this->assertTrue(Schema::hasTable('ai_feedbacks'));
    }

    public function test_postgresql_connection_uses_utc_for_timestamp_round_trips(): void
    {
        $timezone = DB::selectOne('show timezone');

        $this->assertSame('UTC', $timezone->TimeZone);
        $this->assertSame(
            'UTC',
            config('database.connections.pgsql.timezone')
        );
    }
}
