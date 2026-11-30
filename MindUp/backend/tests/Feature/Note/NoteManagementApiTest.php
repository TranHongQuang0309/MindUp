<?php

namespace Tests\Feature\Note;

use App\Models\PracticeContent;
use App\Models\PracticeSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NoteManagementApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_manage_notes_with_revision_protection(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $created = $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'revision' => 0,
                'body' => 'Initial note',
            ])->assertCreated()
            ->assertJsonPath('data.body', 'Initial note')
            ->assertJsonPath('meta.session_revision', 1);

        $noteId = $created->json('data.id');

        $this->actingAs($user)
            ->getJson("/api/v1/practice-sessions/$sessionId/notes")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $noteId);

        $this->actingAs($user)
            ->patchJson(
                "/api/v1/practice-sessions/$sessionId/notes/$noteId",
                ['revision' => 1, 'body' => 'Updated note']
            )->assertOk()
            ->assertJsonPath('data.body', 'Updated note')
            ->assertJsonPath('meta.session_revision', 2);

        $this->actingAs($user)
            ->deleteJson(
                "/api/v1/practice-sessions/$sessionId/notes/$noteId",
                ['revision' => 1]
            )->assertConflict();

        $this->actingAs($user)
            ->deleteJson(
                "/api/v1/practice-sessions/$sessionId/notes/$noteId",
                ['revision' => 2]
            )->assertOk()
            ->assertJsonPath('data.session_revision', 3);

        $this->assertDatabaseMissing('notes', ['id' => $noteId]);
        $this->assertDatabaseHas('practice_sessions', [
            'id' => $sessionId,
            'revision' => 3,
        ]);
        $this->assertDatabaseCount('argument_versions', 0);
    }

    public function test_notes_are_owner_and_session_scoped(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $sessionId = $this->createPracticeSession($owner);
        $otherSessionId = $this->createPracticeSession($owner);

        $noteId = $this->actingAs($owner)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'revision' => 0,
                'body' => 'Private note',
            ])->assertCreated()
            ->json('data.id');

        $this->actingAs($otherUser)
            ->getJson("/api/v1/practice-sessions/$sessionId/notes")
            ->assertNotFound();

        $this->actingAs($otherUser)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'revision' => 1,
                'body' => 'Unauthorized',
            ])->assertNotFound();

        $this->actingAs($owner)
            ->patchJson(
                "/api/v1/practice-sessions/$otherSessionId/notes/$noteId",
                ['revision' => 0, 'body' => 'Cross-session change']
            )->assertNotFound();

        $this->assertDatabaseHas('notes', [
            'id' => $noteId,
            'body' => 'Private note',
        ]);
    }

    public function test_note_mutations_validate_input_and_protected_fields(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'body' => '',
                'practice_session_id' => 999,
                'user_id' => 999,
            ])->assertUnprocessable()
            ->assertJsonValidationErrors([
                'revision',
                'body',
                'practice_session_id',
                'user_id',
            ]);

        $this->assertDatabaseCount('notes', 0);
    }

    public function test_completed_session_notes_remain_editable_without_state_changes(): void
    {
        $user = User::factory()->create();
        $sessionId = $this->createCompletedSession($user);
        $sessionBefore = $this->getSession($sessionId);

        $noteId = $this->actingAs($user)
            ->postJson("/api/v1/practice-sessions/$sessionId/notes", [
                'revision' => 2,
                'body' => 'Historical note',
            ])->assertCreated()
            ->assertJsonPath('meta.session_revision', 3)
            ->json('data.id');

        $this->actingAs($user)
            ->patchJson(
                "/api/v1/practice-sessions/$sessionId/notes/$noteId",
                ['revision' => 3, 'body' => 'Edited historical note']
            )->assertOk()
            ->assertJsonPath('meta.session_revision', 4);

        $sessionAfter = $this->getSession($sessionId);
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
        $content->title = 'Note topic';
        $content->description = 'Note description';
        $content->scope = 'private';
        $content->status = 'available';
        $content->save();

        return (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])->assertCreated()
            ->json('data.id');
    }

    private function getSession(int $sessionId): PracticeSession
    {
        return PracticeSession::query()->findOrFail($sessionId);
    }
}
