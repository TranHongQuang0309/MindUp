<?php

namespace Tests\Feature\Integration;

use App\Jobs\DeletePracticeSessionAudioFiles;
use App\Models\PracticeContent;
use App\Models\PracticeSession;
use App\Models\User;
use App\Services\Audio\InspectAudioFileService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Mockery\MockInterface;
use Symfony\Component\HttpFoundation\Cookie;
use Tests\TestCase;

class BackendWorkflowIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_complete_practice_workflow_preserves_snapshot_lifecycle_and_versions(): void
    {
        $user = User::factory()->create();
        $content = $this->createContent($user, 'private', 'Workflow topic');

        $sessionId = (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])->assertCreated()->json('data.id');

        $content->update(['title' => 'Changed source title']);

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Integrated argument',
            ])->assertOk()->assertJsonPath('data.revision', 1);

        $noteId = $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'revision' => 1,
                'body' => 'Initial note',
            ])->assertCreated()
            ->assertJsonPath('meta.session_revision', 2)
            ->json('data.id');

        $sourceId = $this->actingAs($user)
            ->postJson(
                "/api/v1/practice-sessions/$sessionId/reference-sources",
                [
                    'revision' => 2,
                    'source_name' => 'Primary source',
                    'url' => 'https://example.com/source',
                ]
            )->assertCreated()
            ->assertJsonPath('meta.session_revision', 3)
            ->json('data.id');

        $this->actingAs($user)->patchJson(
            "/api/v1/practice-sessions/$sessionId/notes/$noteId",
            ['revision' => 3, 'body' => 'Updated note']
        )->assertOk()->assertJsonPath('meta.session_revision', 4);

        $this->actingAs($user)->patchJson(
            "/api/v1/practice-sessions/$sessionId/reference-sources/$sourceId",
            ['revision' => 4, 'source_name' => 'Updated source']
        )->assertOk()->assertJsonPath('meta.session_revision', 5);

        $completed = $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/complete", [
                'revision' => 5,
            ])->assertOk()
            ->assertJsonPath('data.status', 'completed')
            ->assertJsonPath('data.revision', 6)
            ->assertJsonPath('data.content_title_snapshot', 'Workflow topic')
            ->assertJsonPath('data.notes.0.body', 'Updated note')
            ->assertJsonPath(
                'data.reference_sources.0.source_name',
                'Updated source'
            );

        $completedAt = $completed->json('data.completed_at');

        $this->actingAs($user)
            ->getJson("/api/v1/practice-sessions/$sessionId")
            ->assertOk()
            ->assertJsonPath('data.argument.body', 'Integrated argument')
            ->assertJsonPath('data.completed_at', $completedAt);

        $this->actingAs($user)
            ->getJson('/api/v1/practice-sessions?status=completed')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $sessionId);

        $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'revision' => 6,
                'body' => 'Post-completion note',
            ])->assertCreated()->assertJsonPath('meta.session_revision', 7);

        $session = PracticeSession::query()->findOrFail($sessionId);
        $this->assertSame('completed', $session->status);
        $this->assertSame($completedAt, $session->completed_at->toISOString());
        $this->assertDatabaseCount('argument_versions', 1);
    }

    public function test_shared_content_availability_affects_only_new_sessions(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $content = $this->createContent($admin, 'shared', 'Shared snapshot');

        $existingId = (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])->assertCreated()->json('data.id');

        $this->actingAs($admin)->patchJson(
            "/api/v1/admin/practice-contents/$content->id/status",
            ['status' => 'unavailable']
        )->assertOk();

        $this->actingAs($user)->postJson('/api/v1/practice-sessions', [
            'practice_content_id' => $content->id,
        ])->assertNotFound();

        $this->actingAs($user)
            ->getJson("/api/v1/practice-sessions/$existingId")
            ->assertOk()
            ->assertJsonPath('data.content_title_snapshot', 'Shared snapshot');

        $this->actingAs($admin)->patchJson(
            "/api/v1/admin/practice-contents/$content->id/status",
            [
                'status' => 'available',
                'quality_confirmed' => true,
            ]
        )->assertOk();

        $this->actingAs($user)->postJson('/api/v1/practice-sessions', [
            'practice_content_id' => $content->id,
        ])->assertCreated();
    }

    public function test_cross_module_revision_conflicts_are_atomic(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createSession($user);

        $noteId = $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'revision' => 0,
                'body' => 'Original note',
            ])->assertCreated()->json('data.id');

        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$sessionId/reference-sources",
            ['revision' => 0, 'source_name' => 'Stale source']
        )->assertConflict();

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Stale argument',
            ])->assertConflict();

        $sourceId = $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$sessionId/reference-sources",
            ['revision' => 1, 'source_name' => 'Current source']
        )->assertCreated()->json('data.id');

        $this->actingAs($user)->patchJson(
            "/api/v1/practice-sessions/$sessionId/notes/$noteId",
            ['revision' => 1, 'body' => 'Stale note update']
        )->assertConflict();

        $this->assertDatabaseHas('notes', [
            'id' => $noteId,
            'body' => 'Original note',
        ]);
        $this->assertDatabaseHas('reference_sources', [
            'id' => $sourceId,
            'source_name' => 'Current source',
        ]);
        $this->assertDatabaseMissing('reference_sources', [
            'source_name' => 'Stale source',
        ]);
        $this->assertDatabaseCount('argument_versions', 0);
        $this->assertDatabaseHas('practice_sessions', [
            'id' => $sessionId,
            'revision' => 2,
        ]);
    }

    public function test_audio_variants_are_isolated_and_session_deletion_queues_only_its_files(): void
    {
        Storage::fake('local');
        Bus::fake([DeletePracticeSessionAudioFiles::class]);
        $this->mock(
            InspectAudioFileService::class,
            fn (MockInterface $mock) => $mock->shouldReceive('inspect')
                ->times(3)
                ->andReturn([
                    'extension' => 'mp3',
                    'mime_type' => 'audio/mpeg',
                    'duration_seconds' => 5.0,
                ])
        );

        $owner = User::factory()->create();
        $other = User::factory()->create();
        $audioOnlySession = $this->createSession($owner);
        $combinedSession = $this->createSession($owner);
        $otherSession = $this->createSession($other);

        $audioOnlyId = $this->uploadAudio($owner, $audioOnlySession);
        $combinedId = $this->uploadAudio($owner, $combinedSession);
        $otherId = $this->uploadAudio($other, $otherSession);

        $this->actingAs($owner)
            ->patchJson("/api/v1/practice-sessions/$audioOnlySession", [
                'revision' => 0,
                'current_recording_id' => $audioOnlyId,
            ])->assertOk();

        $this->actingAs($owner)
            ->patchJson("/api/v1/practice-sessions/$combinedSession", [
                'revision' => 0,
                'body' => 'Text with audio',
                'current_recording_id' => $combinedId,
            ])->assertOk();

        $this->actingAs($owner)
            ->patchJson("/api/v1/practice-sessions/$combinedSession", [
                'revision' => 1,
                'current_recording_id' => $otherId,
            ])->assertUnprocessable();

        $this->assertDatabaseHas('practice_sessions', [
            'id' => $combinedSession,
            'revision' => 1,
        ]);
        $this->assertDatabaseCount('argument_versions', 2);

        $paths = DB::table('audio_recordings')
            ->whereIn('id', [$audioOnlyId, $combinedId, $otherId])
            ->pluck('storage_path', 'id');

        $this->actingAs($owner)
            ->deleteJson("/api/v1/practice-sessions/$audioOnlySession", [
                'revision' => 1,
            ])->assertNoContent();

        Bus::assertDispatched(
            DeletePracticeSessionAudioFiles::class,
            fn (DeletePracticeSessionAudioFiles $job) => $job->paths === [
                $paths[$audioOnlyId],
            ]
        );
        $this->assertDatabaseMissing('audio_recordings', ['id' => $audioOnlyId]);
        $this->assertDatabaseHas('audio_recordings', ['id' => $combinedId]);
        $this->assertDatabaseHas('audio_recordings', ['id' => $otherId]);
        Storage::disk('local')->assertExists($paths[$combinedId]);
        Storage::disk('local')->assertExists($paths[$otherId]);
    }

    public function test_real_http_sessions_are_revoked_by_logout_lock_and_password_reset(): void
    {
        $user = User::factory()->create([
            'email' => 'workflow@example.com',
            'password' => 'current-password',
        ]);
        $admin = User::factory()->create(['role' => 'admin']);

        $logoutCookie = $this->sessionCookieFrom($this->login($user));
        $this->app['auth']->forgetGuards();
        $this->withSessionCookie($logoutCookie)
            ->postJson('/api/v1/auth/logout')->assertNoContent();
        $this->app['auth']->forgetGuards();
        $this->withSessionCookie($logoutCookie)
            ->getJson('/api/v1/auth/me')->assertUnauthorized();

        $lockedCookie = $this->sessionCookieFrom($this->login($user));
        $this->actingAs($admin)->patchJson("/api/v1/admin/users/$user->id/status", [
            'status' => 'locked',
        ])->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withSessionCookie($lockedCookie)
            ->getJson('/api/v1/auth/me')->assertForbidden();
        $this->login($user)->assertUnprocessable();

        $this->actingAs($admin)->patchJson("/api/v1/admin/users/$user->id/status", [
            'status' => 'active',
        ])->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withSessionCookie($lockedCookie)
            ->getJson('/api/v1/auth/me')->assertUnauthorized();

        $resetCookie = $this->sessionCookieFrom($this->login($user));
        $token = Password::createToken($user);
        $this->postJson('/api/v1/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'new-password123',
            'password_confirmation' => 'new-password123',
        ])->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withSessionCookie($resetCookie)
            ->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    private function createContent(User $creator, string $scope, string $title): PracticeContent
    {
        $content = new PracticeContent;
        $content->creator()->associate($creator);
        $content->title = $title;
        $content->description = 'Integration description';
        $content->guidance = 'Integration guidance';
        $content->scope = $scope;
        $content->status = 'available';
        $content->save();

        return $content;
    }

    private function createSession(User $user): int
    {
        $content = $this->createContent($user, 'private', 'Audio integration');

        return (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])->assertCreated()->json('data.id');
    }

    private function uploadAudio(User $user, int $sessionId): int
    {
        $file = UploadedFile::fake()->create('recording.mp3', 10, 'audio/mpeg');
        file_put_contents($file->getPathname(), str_repeat('a', 1024));

        return (int) $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$sessionId/audio-recordings",
            ['audio' => $file]
        )->assertCreated()->assertJsonMissingPath('data.storage_path')->json('data.id');
    }

    private function login(User $user): TestResponse
    {
        return $this->withHeader('Origin', 'http://localhost:3000')
            ->postJson('/api/v1/auth/login', [
                'email' => $user->email,
                'password' => 'current-password',
            ]);
    }

    private function sessionCookieFrom(TestResponse $response): Cookie
    {
        $response->assertOk();
        $cookie = collect($response->headers->getCookies())
            ->first(fn (Cookie $cookie) => $cookie->getName() === config('session.cookie'));
        $this->assertInstanceOf(Cookie::class, $cookie);

        return $cookie;
    }

    private function withSessionCookie(Cookie $cookie): static
    {
        return $this->withCredentials()
            ->withUnencryptedCookie($cookie->getName(), $cookie->getValue())
            ->withHeader('Origin', 'http://localhost:3000');
    }
}
