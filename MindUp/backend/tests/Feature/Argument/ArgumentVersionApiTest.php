<?php

namespace Tests\Feature\Argument;

use App\Models\PracticeContent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ArgumentVersionApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_argument_updates_create_numbered_immutable_snapshots(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'First version',
            ])->assertOk();

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 1,
                'body' => 'Second version',
            ])->assertOk()
            ->assertJsonPath('data.argument.body', 'Second version');

        $this->assertDatabaseHas('argument_versions', [
            'version_number' => 1,
            'body_snapshot' => 'First version',
        ]);
        $this->assertDatabaseHas('argument_versions', [
            'version_number' => 2,
            'body_snapshot' => 'Second version',
        ]);

        $this->actingAs($user)
            ->getJson("/api/v1/practice-sessions/$sessionId")
            ->assertOk()
            ->assertJsonPath('data.argument.body', 'Second version');
    }

    public function test_unchanged_argument_does_not_create_duplicate_version(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Stable argument',
            ])->assertOk();

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 1,
                'body' => 'Stable argument',
            ])->assertOk()
            ->assertJsonPath('data.revision', 2);

        $this->assertDatabaseCount('argument_versions', 1);
    }

    public function test_version_history_is_paginated_and_ordered_newest_first(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        foreach (['First', 'Second', 'Third'] as $revision => $body) {
            $this->actingAs($user)
                ->patchJson("/api/v1/practice-sessions/$sessionId", [
                    'revision' => $revision,
                    'body' => $body,
                ])->assertOk();
        }

        $response = $this->actingAs($user)
            ->getJson(
                "/api/v1/practice-sessions/$sessionId/versions?per_page=2"
            )
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.version_number', 3)
            ->assertJsonPath('data.0.body_snapshot', 'Third')
            ->assertJsonPath('data.0.creator.id', $user->id)
            ->assertJsonPath(
                'data.0.creator.full_name',
                $user->full_name
            )
            ->assertJsonMissingPath('data.0.creator.email')
            ->assertJsonPath('data.1.version_number', 2)
            ->assertJsonPath('meta.total', 3);

        $versionId = $response->json('data.1.id');

        $this->actingAs($user)
            ->getJson(
                "/api/v1/practice-sessions/$sessionId/versions/$versionId"
            )
            ->assertOk()
            ->assertJsonPath('data.version_number', 2)
            ->assertJsonPath('data.body_snapshot', 'Second')
            ->assertJsonPath('data.creator.id', $user->id)
            ->assertJsonMissingPath('data.creator.status');

        $this->actingAs($user)
            ->getJson(
                "/api/v1/practice-sessions/$sessionId/versions?per_page=51"
            )
            ->assertUnprocessable()
            ->assertJsonValidationErrors('per_page');
    }

    public function test_version_history_requires_ownership_and_session_membership(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $sessionId = $this->createPracticeSession($owner);
        $otherSessionId = $this->createPracticeSession($owner);

        $this->actingAs($owner)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Protected version',
            ])->assertOk();

        $versionId = (int) $this->actingAs($owner)
            ->getJson("/api/v1/practice-sessions/$sessionId/versions")
            ->assertOk()
            ->json('data.0.id');

        $this->actingAs($otherUser)
            ->getJson("/api/v1/practice-sessions/$sessionId/versions")
            ->assertNotFound();

        $this->actingAs($otherUser)
            ->getJson(
                "/api/v1/practice-sessions/$sessionId/versions/$versionId"
            )
            ->assertNotFound();

        $this->actingAs($owner)
            ->getJson(
                "/api/v1/practice-sessions/$otherSessionId/versions/$versionId"
            )
            ->assertNotFound();
    }

    private function createPracticeSession(User $user): int
    {
        $content = new PracticeContent;
        $content->creator()->associate($user);
        $content->title = 'Argument topic';
        $content->description = 'Argument description';
        $content->guidance = null;
        $content->scope = 'private';
        $content->status = 'available';
        $content->save();

        return (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])
            ->assertCreated()
            ->json('data.id');
    }
}
