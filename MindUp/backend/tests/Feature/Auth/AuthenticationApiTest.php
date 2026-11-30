<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AuthenticationApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_without_assigning_privileged_fields(): void
    {
        Notification::fake();

        $response = $this->postJson('/api/v1/auth/register', [
            'full_name' => 'Nguyen Van A',
            'email' => '  USER@EXAMPLE.COM ',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('data.email', 'user@example.com')
            ->assertJsonPath('data.role', 'user')
            ->assertJsonPath('data.status', 'active')
            ->assertJsonMissingPath('data.password');

        $user = User::query()->sole();

        $this->assertTrue(Hash::check('password123', $user->password));
        $this->assertNull($user->email_verified_at);
        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_registration_rejects_privileged_fields_and_duplicate_email(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $this->postJson('/api/v1/auth/register', [
            'full_name' => 'Attacker',
            'email' => 'existing@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
            'status' => 'locked',
            'email_verified_at' => now()->toISOString(),
        ])->assertUnprocessable()
            ->assertJsonValidationErrors([
                'email',
                'role',
                'status',
                'email_verified_at',
            ]);
    }

    public function test_active_user_can_login_and_logout(): void
    {
        $this->withHeader('Origin', 'http://localhost:3000');

        $user = User::factory()->create([
            'email' => 'user@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => ' USER@EXAMPLE.COM ',
            'password' => 'password123',
        ])->assertOk()
            ->assertJsonPath('data.id', $user->id);

        $this->assertAuthenticatedAs($user);

        $this->postJson('/api/v1/auth/logout')->assertNoContent();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_login_without_a_stateful_spa_session_is_rejected_safely(): void
    {
        User::factory()->create([
            'email' => 'user@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'user@example.com',
            'password' => 'password123',
        ])->assertBadRequest();
    }

    public function test_login_rejects_invalid_credentials_and_locked_account(): void
    {
        $this->withHeader('Origin', 'http://localhost:3000');

        User::factory()->create([
            'email' => 'locked@example.com',
            'password' => 'password123',
            'status' => 'locked',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'locked@example.com',
            'password' => 'password123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->postJson('/api/v1/auth/login', [
            'email' => 'locked@example.com',
            'password' => 'incorrect-password',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_me_requires_authentication_and_rejects_locked_account(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();

        $activeUser = User::factory()->create();
        $this->actingAs($activeUser)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.id', $activeUser->id)
            ->assertJsonMissingPath('data.password');

        $lockedUser = User::factory()->create(['status' => 'locked']);
        $this->actingAs($lockedUser)
            ->getJson('/api/v1/auth/me')
            ->assertForbidden();
    }

    public function test_unverified_user_can_request_and_complete_email_verification(): void
    {
        Notification::fake();
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)
            ->postJson('/api/v1/auth/email/verification-notification')
            ->assertOk();

        Notification::assertSentTo($user, VerifyEmail::class);

        $url = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(30),
            [
                'id' => $user->id,
                'hash' => sha1($user->email),
            ]
        );

        $this->actingAs($user)
            ->getJson($url)
            ->assertOk();

        $this->assertTrue($user->fresh()->hasVerifiedEmail());
    }

    public function test_forgot_password_does_not_disclose_account_existence(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'known@example.com']);

        $knownResponse = $this->postJson('/api/v1/auth/forgot-password', [
            'email' => 'known@example.com',
        ])->assertOk();

        $unknownResponse = $this->postJson('/api/v1/auth/forgot-password', [
            'email' => 'unknown@example.com',
        ])->assertOk();

        $this->assertSame(
            $knownResponse->json('message'),
            $unknownResponse->json('message')
        );
        Notification::assertSentTo($user, ResetPassword::class);
    }

    public function test_user_can_reset_password_with_valid_token(): void
    {
        $this->withHeader('Origin', 'http://localhost:3000');

        $user = User::factory()->create([
            'email' => 'reset@example.com',
            'password' => 'old-password',
        ]);
        $token = Password::createToken($user);

        $this->postJson('/api/v1/auth/reset-password', [
            'email' => 'reset@example.com',
            'token' => $token,
            'password' => 'new-password123',
            'password_confirmation' => 'new-password123',
        ])->assertOk();

        $this->assertTrue(
            Hash::check('new-password123', $user->fresh()->password)
        );
    }
}
