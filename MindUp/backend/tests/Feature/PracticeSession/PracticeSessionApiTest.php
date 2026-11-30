<?php

namespace Tests\Feature\PracticeSession;

use App\Models\PracticeContent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PracticeSessionApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_start_requires_authentication_and_snapshots_accessible_content(): void
    {
        $owner = User::factory()->create();
        $user = User::factory()->create();
        $content = $this->createContent($owner, 'shared');

        $this->postJson('/api/v1/practice-sessions', [
            'practice_content_id' => $content->id,
        ])->assertUnauthorized();

        $response = $this->actingAs($user)->postJson(
            '/api/v1/practice-sessions',
            [
                'practice_content_id' => $content->id,
                'target_duration_seconds' => 600,
            ]
        )->assertCreated()
            ->assertJsonPath('data.content_title_snapshot', 'Original title')
            ->assertJsonPath(
                'data.content_description_snapshot',
                'Original description'
            )
            ->assertJsonPath('data.content_guidance_snapshot', 'Guidance')
            ->assertJsonPath('data.status', 'in_progress')
            ->assertJsonPath('data.revision', 0)
            ->assertJsonPath('data.target_duration_seconds', 600)
            ->assertJsonPath('data.argument.body', null)
            ->assertJsonPath('data.argument.creator.id', $user->id)
            ->assertJsonPath(
                'data.argument.creator.full_name',
                $user->full_name
            )
            ->assertJsonMissingPath('data.argument.creator.email')
            ->assertJsonMissingPath('data.argument.creator.status');

        $sessionId = $response->json('data.id');

        $content->update([
            'title' => 'Changed title',
            'description' => 'Changed description',
        ]);

        $this->actingAs($user)
            ->getJson("/api/v1/practice-sessions/$sessionId")
            ->assertOk()
            ->assertJsonPath('data.content_title_snapshot', 'Original title')
            ->assertJsonPath(
                'data.content_description_snapshot',
                'Original description'
            );

        $this->assertDatabaseHas('arguments', [
            'practice_session_id' => $sessionId,
            'body' => null,
        ]);
    }

    public function test_start_rejects_inaccessible_or_unavailable_content(): void
    {
        $owner = User::factory()->create();
        $user = User::factory()->create();
        $privateContent = $this->createContent($owner, 'private');
        $unavailableContent = $this->createContent(
            $owner,
            'shared',
            'unavailable'
        );

        $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $privateContent->id,
            ])->assertNotFound();

        $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $unavailableContent->id,
            ])->assertNotFound();
    }

    public function test_session_details_and_updates_are_owner_scoped(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $sessionId = $this->createPracticeSession($owner);

        $this->actingAs($otherUser)
            ->getJson("/api/v1/practice-sessions/$sessionId")
            ->assertNotFound();

        $this->actingAs($otherUser)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Unauthorized change',
            ])->assertNotFound();

        $this->assertDatabaseMissing('argument_versions', [
            'body_snapshot' => 'Unauthorized change',
        ]);
    }

    public function test_save_creates_versions_and_enforces_revision_protection(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'First argument',
            ])->assertOk()
            ->assertJsonPath('data.argument.body', 'First argument')
            ->assertJsonPath('data.revision', 1);

        $this->assertDatabaseHas('argument_versions', [
            'version_number' => 1,
            'body_snapshot' => 'First argument',
        ]);

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Stale argument',
            ])->assertConflict();

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 1,
                'body' => '',
            ])->assertUnprocessable()
            ->assertJsonValidationErrors('body');

        $this->assertDatabaseHas('practice_sessions', [
            'id' => $sessionId,
            'revision' => 1,
        ]);
        $this->assertDatabaseMissing('argument_versions', [
            'body_snapshot' => 'Stale argument',
        ]);
    }

    public function test_completion_requires_saved_argument_and_matching_revision(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/complete", [
                'revision' => 0,
            ])->assertUnprocessable();

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Ready to complete',
            ])->assertOk();

        $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/complete", [
                'revision' => 0,
            ])->assertConflict();

        $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/complete", [
                'revision' => 1,
            ])->assertOk()
            ->assertJsonPath('data.status', 'completed')
            ->assertJsonPath('data.revision', 2);

        $this->assertDatabaseHas('practice_sessions', [
            'id' => $sessionId,
            'status' => 'completed',
            'revision' => 2,
        ]);
    }

    public function test_history_is_owner_scoped_filterable_and_paginated(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $firstSession = $this->createPracticeSession($user);
        $this->createPracticeSession($user);
        $this->createPracticeSession($otherUser);

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$firstSession", [
                'revision' => 0,
                'body' => 'Completed argument',
            ])->assertOk();
        $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$firstSession/complete", [
                'revision' => 1,
            ])->assertOk();

        $this->actingAs($user)
            ->getJson('/api/v1/practice-sessions?status=in_progress&per_page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'in_progress')
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('meta.per_page', 1);

        $this->actingAs($user)
            ->getJson('/api/v1/practice-sessions?status=invalid')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('status');
    }

    public function test_delete_is_owner_scoped_and_revision_protected(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $sessionId = $this->createPracticeSession($owner);

        $this->actingAs($otherUser)
            ->deleteJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
            ])->assertNotFound();

        $this->actingAs($owner)
            ->deleteJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 1,
            ])->assertConflict();

        $this->actingAs($owner)
            ->deleteJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
            ])->assertNoContent();

        $this->assertDatabaseMissing('practice_sessions', ['id' => $sessionId]);
        $this->assertDatabaseMissing('arguments', [
            'practice_session_id' => $sessionId,
        ]);
    }

    private function createPracticeSession(User $user): int
    {
        $content = $this->createContent($user, 'private');

        return (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])
            ->assertCreated()
            ->json('data.id');
    }

    private function createContent(
        User $creator,
        string $scope,
        string $status = 'available'
    ): PracticeContent {
        $content = new PracticeContent;
        $content->creator()->associate($creator);
        $content->title = 'Original title';
        $content->description = 'Original description';
        $content->guidance = 'Guidance';
        $content->scope = $scope;
        $content->status = $status;
        $content->save();

        return $content;
    }
}
