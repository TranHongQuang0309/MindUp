<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AdminAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware([
            'auth:sanctum',
            'account.active',
            'verified',
            'admin',
        ])->get('/api/v1/admin/test-access', fn () => response()->json([
            'message' => 'authorized',
        ]));
    }

    public function test_admin_routes_require_authentication(): void
    {
        $this->getJson('/api/v1/admin/test-access')->assertUnauthorized();
    }

    public function test_regular_user_cannot_access_admin_routes(): void
    {
        $this->actingAs(User::factory()->create())
            ->getJson('/api/v1/admin/test-access')
            ->assertForbidden();
    }

    public function test_unverified_admin_cannot_access_admin_routes(): void
    {
        $admin = User::factory()->unverified()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/test-access')
            ->assertForbidden();
    }

    public function test_locked_admin_cannot_access_admin_routes(): void
    {
        $admin = User::factory()->create([
            'role' => 'admin',
            'status' => 'locked',
        ]);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/test-access')
            ->assertForbidden();
    }

    public function test_active_verified_admin_can_access_admin_routes(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/test-access')
            ->assertOk()
            ->assertJsonPath('message', 'authorized');
    }
}
