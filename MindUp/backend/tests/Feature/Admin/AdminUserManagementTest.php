<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AdminUserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_search_filter_and_paginate_users_safely(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        User::factory()->create([
            'full_name' => 'Nguyen Target',
            'email' => 'target@example.com',
            'status' => 'locked',
        ]);
        User::factory()->create([
            'full_name' => 'Unrelated User',
            'email' => 'other@example.com',
        ]);

        $this->actingAs($admin)
            ->getJson(
                '/api/v1/admin/users?search=TARGET&status=locked&per_page=1'
            )
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.email', 'target@example.com')
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonMissingPath('data.0.password')
            ->assertJsonMissingPath('data.0.remember_token')
            ->assertJsonMissingPath('data.0.sessions');

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/users?per_page=51')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('per_page');
    }

    public function test_admin_can_view_user_without_sensitive_data(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();

        $this->actingAs($admin)
            ->getJson("/api/v1/admin/users/$user->id")
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonMissingPath('data.password')
            ->assertJsonMissingPath('data.remember_token')
            ->assertJsonMissingPath('data.token')
            ->assertJsonMissingPath('data.session_payload');
    }

    public function test_locking_user_revokes_sessions_and_preserves_data(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        DB::table('sessions')->insert([
            'id' => 'member-session',
            'user_id' => $user->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'PHPUnit',
            'payload' => base64_encode('test-session'),
            'last_activity' => now()->timestamp,
        ]);
        $this->assertSame(
            1,
            DB::table('sessions')->where('user_id', $user->id)->count()
        );

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/$user->id/status", [
                'status' => 'locked',
            ])->assertOk()
            ->assertJsonPath('data.status', 'locked');

        $this->assertSame(
            0,
            DB::table('sessions')->where('user_id', $user->id)->count()
        );
        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'status' => 'locked',
        ]);

        $this->actingAs($user->fresh())
            ->getJson('/api/v1/auth/me')
            ->assertForbidden();
    }

    public function test_unlocking_user_does_not_restore_revoked_sessions(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['status' => 'locked']);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/$user->id/status", [
                'status' => 'active',
            ])->assertOk()
            ->assertJsonPath('data.status', 'active');

        $this->assertSame(
            0,
            DB::table('sessions')->where('user_id', $user->id)->count()
        );
    }

    public function test_same_status_is_successful_without_touching_timestamp(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create(['status' => 'active']);
        $originalUpdatedAt = now()->subDay()->startOfSecond();
        DB::table('users')->where('id', $user->id)->update([
            'updated_at' => $originalUpdatedAt,
        ]);
        $originalUpdatedAt = $user->fresh()->updated_at;

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/$user->id/status", [
                'status' => 'active',
            ])->assertOk();

        $this->assertTrue(
            $originalUpdatedAt->equalTo($user->fresh()->updated_at)
        );
    }

    public function test_admin_status_cannot_be_changed_and_fields_are_restricted(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $otherAdmin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/$admin->id/status", [
                'status' => 'locked',
            ])->assertUnprocessable()
            ->assertJsonValidationErrors('status');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/$otherAdmin->id/status", [
                'status' => 'locked',
            ])->assertUnprocessable()
            ->assertJsonValidationErrors('status');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/users/$user->id/status", [
                'status' => 'invalid',
                'role' => 'admin',
                'email' => 'changed@example.com',
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['status', 'role', 'email']);

        $this->assertSame('active', $admin->fresh()->status);
        $this->assertSame('active', $otherAdmin->fresh()->status);
        $this->assertSame('user', $user->fresh()->role);
        $this->assertNotSame('changed@example.com', $user->fresh()->email);
    }
}
