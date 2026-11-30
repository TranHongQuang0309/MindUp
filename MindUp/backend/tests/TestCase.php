<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        $this->guardTestingDatabaseBeforeApplicationBoot();

        parent::setUp();

        $this->assertSame(
            'testing',
            $this->app->environment(),
            'Feature tests must run in the testing environment.'
        );

        $this->assertSame(
            'pgsql',
            config('database.default'),
            'Feature tests must use the isolated PostgreSQL connection.'
        );

        $this->assertSame(
            'mindup_testing',
            config('database.connections.pgsql.database'),
            'Feature tests must never use the development database.'
        );
    }

    private function guardTestingDatabaseBeforeApplicationBoot(): void
    {
        $environment = $_ENV['APP_ENV'] ?? $_SERVER['APP_ENV'] ?? false;
        $connection = $_ENV['DB_CONNECTION']
            ?? $_SERVER['DB_CONNECTION']
            ?? false;
        $database = $_ENV['DB_DATABASE']
            ?? $_SERVER['DB_DATABASE']
            ?? false;

        if (
            $environment !== 'testing'
            || $connection !== 'pgsql'
            || $database !== 'mindup_testing'
        ) {
            throw new RuntimeException(
                'Refusing to boot feature tests outside the isolated '
                .'PostgreSQL testing database.'
            );
        }
    }
}
