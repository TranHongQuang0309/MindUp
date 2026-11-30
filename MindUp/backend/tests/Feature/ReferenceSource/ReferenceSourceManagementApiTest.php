<?php

namespace Tests\Feature\ReferenceSource;

use App\Models\PracticeContent;
use App\Models\PracticeSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReferenceSourceManagementApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_manage_sources_with_revision_protection(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);
        $baseUrl = "/api/v1/practice-sessions/$sessionId/reference-sources";

        $created = $this->actingAs($user)->postJson($baseUrl, [
            'revision' => 0,
            'source_name' => 'Original source',
            'url' => 'https://example.com/article',
            'citation' => 'Original citation',
        ])->assertCreated()
            ->assertJsonPath('data.source_name', 'Original source')
            ->assertJsonPath('meta.session_revision', 1);

        $sourceId = $created->json('data.id');

        $this->actingAs($user)->getJson($baseUrl)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $sourceId);

        $this->actingAs($user)->patchJson("$baseUrl/$sourceId", [
            'revision' => 1,
            'source_name' => 'Updated source',
            'url' => null,
            'citation' => 'Updated citation',
        ])->assertOk()
            ->assertJsonPath('data.source_name', 'Updated source')
            ->assertJsonPath('data.url', null)
            ->assertJsonPath('meta.session_revision', 2);

        $this->actingAs($user)->deleteJson("$baseUrl/$sourceId", [
            'revision' => 1,
        ])->assertConflict();

        $this->actingAs($user)->deleteJson("$baseUrl/$sourceId", [
            'revision' => 2,
        ])->assertOk()
            ->assertJsonPath('data.session_revision', 3);

        $this->assertDatabaseMissing('reference_sources', ['id' => $sourceId]);
        $this->assertDatabaseHas('practice_sessions', [
            'id' => $sessionId,
            'revision' => 3,
        ]);
        $this->assertDatabaseCount('argument_versions', 0);
    }

    public function test_sources_are_owner_and_session_scoped(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $sessionId = $this->createPracticeSession($owner);
        $otherSessionId = $this->createPracticeSession($owner);
        $baseUrl = "/api/v1/practice-sessions/$sessionId/reference-sources";

        $sourceId = $this->actingAs($owner)->postJson($baseUrl, [
            'revision' => 0,
            'source_name' => 'Private source',
        ])->assertCreated()->json('data.id');

        $this->actingAs($otherUser)->getJson($baseUrl)->assertNotFound();
        $this->actingAs($otherUser)->postJson($baseUrl, [
            'revision' => 1,
            'source_name' => 'Unauthorized',
        ])->assertNotFound();

        $this->actingAs($owner)->patchJson(
            "/api/v1/practice-sessions/$otherSessionId/reference-sources/$sourceId",
            ['revision' => 0, 'source_name' => 'Cross-session change']
        )->assertNotFound();

        $this->assertDatabaseHas('reference_sources', [
            'id' => $sourceId,
            'source_name' => 'Private source',
        ]);
    }

    public function test_source_mutations_validate_input_and_protected_fields(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $this->actingAs($user)->postJson(
            "/api/v1/practice-sessions/$sessionId/reference-sources",
            [
                'source_name' => '',
                'url' => 'javascript:alert(1)',
                'practice_session_id' => 999,
                'user_id' => 999,
            ]
        )->assertUnprocessable()
            ->assertJsonValidationErrors([
                'revision',
                'source_name',
                'url',
                'practice_session_id',
                'user_id',
            ]);

        $this->assertDatabaseCount('reference_sources', 0);
    }

    public function test_completed_session_sources_remain_editable_without_state_changes(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createCompletedSession($user);
        $sessionBefore = PracticeSession::query()->findOrFail($sessionId);
        $baseUrl = "/api/v1/practice-sessions/$sessionId/reference-sources";

        $sourceId = $this->actingAs($user)->postJson($baseUrl, [
            'revision' => 2,
            'source_name' => 'Historical source',
        ])->assertCreated()
            ->assertJsonPath('meta.session_revision', 3)
            ->json('data.id');

        $this->actingAs($user)->patchJson("$baseUrl/$sourceId", [
            'revision' => 3,
            'source_name' => 'Edited historical source',
            'url' => 'https://example.com',
        ])->assertOk()
            ->assertJsonPath('meta.session_revision', 4);

        $sessionAfter = PracticeSession::query()->findOrFail($sessionId);
        $this->assertSame('completed', $sessionAfter->status);
        $this->assertTrue(
            $sessionBefore->started_at->equalTo($sessionAfter->started_at)
        );
        $this->assertTrue(
            $sessionBefore->completed_at->equalTo($sessionAfter->completed_at)
        );
        $this->assertNotNull($sessionAfter->last_saved_at);
        $this->assertDatabaseCount('argument_versions', 1);
    }

    private function createCompletedSession(User $user): int
    {
        $sessionId = $this->createPracticeSession($user);
        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Completed argument',
            ])->assertOk();
        $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/complete", [
                'revision' => 1,
            ])->assertOk();

        return $sessionId;
    }

    private function createPracticeSession(User $user): int
    {
        $content = new PracticeContent;
        $content->creator()->associate($user);
        $content->title = 'Source topic';
        $content->description = 'Source description';
        $content->scope = 'private';
        $content->status = 'available';
        $content->save();

        return (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])->assertCreated()
            ->json('data.id');
    }
}
