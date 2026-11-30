<?php

namespace Tests\Feature\Documentation;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiDocumentationTest extends TestCase
{
    use RefreshDatabase;

    public function test_documentation_ui_and_spec_are_available_in_testing(): void
    {
        $this->withoutVite();

        $this->get('/api/documentation')
            ->assertOk()
            ->assertSee('MindUp API Documentation')
            ->assertSee('/api/documentation/openapi.yaml');

        $response = $this->get('/api/documentation/openapi.yaml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/yaml; charset=UTF-8')
            ->assertHeader('Cache-Control', 'no-store, private');

        $spec = file_get_contents(
            $response->baseResponse->getFile()->getPathname()
        );

        $this->assertIsString($spec);
        $this->assertStringContainsString('openapi: 3.0.3', $spec);
        $this->assertStringContainsString(
            'requestArgumentVersionAiFeedback',
            $spec
        );
        $this->assertStringNotContainsString('GEMINI_API_KEY=', $spec);
    }

    public function test_documentation_ui_and_spec_can_be_disabled(): void
    {
        config(['api_documentation.enabled' => false]);

        $this->get('/api/documentation')->assertNotFound();
        $this->get('/api/documentation/openapi.yaml')->assertNotFound();
    }

    public function test_non_local_documentation_requires_an_active_verified_admin(): void
    {
        $this->withoutVite();
        $this->app->detectEnvironment(fn (): string => 'production');
        config(['api_documentation.enabled' => true]);

        $this->get('/api/documentation')->assertUnauthorized();

        $user = User::factory()->create([
            'role' => 'user',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);
        $this->actingAs($user)->get('/api/documentation')->assertForbidden();

        $admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'active',
            'email_verified_at' => now(),
        ]);
        $this->actingAs($admin)->get('/api/documentation')->assertOk();
        $this->actingAs($admin)
            ->get('/api/documentation/openapi.yaml')
            ->assertOk();
    }
}
