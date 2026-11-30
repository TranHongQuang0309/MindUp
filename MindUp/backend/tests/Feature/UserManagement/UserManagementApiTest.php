<?php

namespace Tests\Feature\UserManagement;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Testing\TestResponse;
use Symfony\Component\HttpFoundation\Cookie;
use Tests\TestCase;

class UserManagementApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_retrieval_requires_owner_and_hides_sensitive_data(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();

        $user = User::factory()->create();

        $this->actingAs($user)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonMissingPath('data.password')
            ->assertJsonMissingPath('data.remember_token');
    }

    public function test_full_name_update_does_not_require_current_password(): void
    {
        $user = User::factory()->create([
            'full_name' => 'Old Name',
            'email' => 'user@example.com',
        ]);

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'full_name' => 'New Name',
            ])
            ->assertOk()
            ->assertJsonPath('data.full_name', 'New Name')
            ->assertJsonPath('data.email', 'user@example.com')
            ->assertJsonMissingPath('data.password');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'full_name' => 'New Name',
            'email' => 'user@example.com',
        ]);
    }

    public function test_email_change_requires_current_password_and_reverification(): void
    {
        Notification::fake();
        $user = User::factory()->create([
            'email' => 'old@example.com',
            'password' => 'current-password',
        ]);

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'email' => 'new@example.com',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('current_password');

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'email' => 'new@example.com',
                'current_password' => 'wrong-password',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('current_password');

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'email' => ' NEW@EXAMPLE.COM ',
                'current_password' => 'current-password',
            ])
            ->assertOk()
            ->assertJsonPath('data.email', 'new@example.com')
            ->assertJsonPath('data.email_verified_at', null);

        $user->refresh();
        $this->assertNull($user->email_verified_at);
        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_unchanged_email_does_not_require_password(): void
    {
        $user = User::factory()->create(['email' => 'user@example.com']);

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'email' => ' USER@EXAMPLE.COM ',
            ])
            ->assertOk()
            ->assertJsonPath('data.email', 'user@example.com');

        $this->assertNotNull($user->fresh()->email_verified_at);
    }

    public function test_profile_update_validates_email_uniqueness_and_format(): void
    {
        $user = User::factory()->create([
            'password' => 'current-password',
        ]);
        User::factory()->create(['email' => 'taken@example.com']);

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'email' => 'not-an-email',
                'current_password' => 'current-password',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'email' => 'taken@example.com',
                'current_password' => 'current-password',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_profile_update_rejects_system_managed_fields(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patchJson('/api/v1/auth/me', [
                'id' => 999,
                'role' => 'admin',
                'status' => 'locked',
                'password' => 'attacker-password',
                'email_verified_at' => now()->toISOString(),
                'created_at' => now()->toISOString(),
                'updated_at' => now()->toISOString(),
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'id',
                'role',
                'status',
                'password',
                'email_verified_at',
                'created_at',
                'updated_at',
            ]);

        $user->refresh();
        $this->assertSame('user', $user->role);
        $this->assertSame('active', $user->status);
    }

    public function test_password_change_validates_current_and_confirmed_password(): void
    {
        $user = User::factory()->create([
            'password' => 'current-password',
        ]);

        $this->actingAs($user)
            ->withSession([])
            ->putJson('/api/v1/auth/password', [
                'current_password' => 'wrong-password',
                'password' => 'new-password123',
                'password_confirmation' => 'new-password123',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('current_password');

        $this->actingAs($user)
            ->withSession([])
            ->putJson('/api/v1/auth/password', [
                'current_password' => 'current-password',
                'password' => 'new-password123',
                'password_confirmation' => 'different-password',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('password');

        $this->assertTrue(
            Hash::check('current-password', $user->fresh()->password)
        );
    }

    public function test_password_change_revokes_other_real_sessions_and_preserves_current_session(): void
    {
        DB::table('sessions')->delete();

        $user = User::factory()->create([
            'email' => 'user@example.com',
            'password' => 'current-password',
        ]);

        $firstLogin = $this->loginThroughHttp($user);
        $firstCookie = $this->sessionCookieFrom($firstLogin);
        $firstSessionId = DB::table('sessions')
            ->where('user_id', $user->id)
            ->sole()
            ->id;

        $this->app['auth']->forgetGuards();
        $secondLogin = $this->loginThroughHttp($user);
        $secondCookie = $this->sessionCookieFrom($secondLogin);
        $secondSessionId = DB::table('sessions')
            ->where('user_id', $user->id)
            ->where('id', '!=', $firstSessionId)
            ->value('id');

        $this->assertSame(
            2,
            DB::table('sessions')->where('user_id', $user->id)->count()
        );
        $this->assertNotNull($secondSessionId);
        $this->assertNotSame(
            $firstCookie->getValue(),
            $secondCookie->getValue()
        );

        $this->app['auth']->forgetGuards();
        $passwordChangeResponse = $this->withCredentials()
            ->withUnencryptedCookie(
                $secondCookie->getName(),
                $secondCookie->getValue()
            )->withHeader('Origin', 'http://localhost:3000')
            ->putJson('/api/v1/auth/password', [
                'current_password' => 'current-password',
                'password' => 'new-password123',
                'password_confirmation' => 'new-password123',
            ])
            ->assertOk();
        $currentCookie = $this->sessionCookieFrom($passwordChangeResponse);

        $this->assertTrue(
            Hash::check('new-password123', $user->fresh()->password)
        );
        $this->assertSame(
            1,
            DB::table('sessions')->where('user_id', $user->id)->count()
        );
        $this->assertDatabaseMissing('sessions', ['id' => $firstSessionId]);
        $this->assertDatabaseHas('sessions', ['id' => $secondSessionId]);

        $this->app['auth']->forgetGuards();
        $this->withCredentials()->withUnencryptedCookie(
            $currentCookie->getName(),
            $currentCookie->getValue()
        )->withHeader('Origin', 'http://localhost:3000')
            ->getJson('/api/v1/auth/me')
            ->assertOk();
    }

    private function loginThroughHttp(User $user): TestResponse
    {
        return $this->withHeader('Origin', 'http://localhost:3000')
            ->postJson('/api/v1/auth/login', [
                'email' => $user->email,
                'password' => 'current-password',
            ])
            ->assertOk();
    }

    private function sessionCookieFrom(
        TestResponse $response
    ): Cookie {
        $cookie = collect($response->headers->getCookies())
            ->first(fn (Cookie $cookie): bool => $cookie->getName()
                === config('session.cookie'));

        $this->assertInstanceOf(Cookie::class, $cookie);

        return $cookie;
    }
}
