<?php

namespace Tests\Feature\Admin;

use App\Models\PracticeContent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminPracticeContentManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_search_filter_and_paginate_shared_contents(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $shared = $this->createContent(
            $admin,
            'shared',
            'unavailable',
            'Target shared topic'
        );
        $this->createContent($admin, 'shared', 'available', 'Other topic');
        $this->createContent($admin, 'private', 'unavailable', 'Target private');

        $this->actingAs($admin)
            ->getJson(
                '/api/v1/admin/practice-contents?search=TARGET&status=unavailable&per_page=1'
            )
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $shared->id)
            ->assertJsonPath('data.0.scope', 'shared')
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('meta.per_page', 1);

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/practice-contents?per_page=51')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('per_page');
    }

    public function test_admin_searches_title_and_description_without_vietnamese_accents(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $matching = $this->createContent(
            $admin,
            'shared',
            'available',
            'Góc nhìn hôm nay',
            'Thảo luận về trách nhiệm của sinh viên'
        );
        $this->createContent(
            $admin,
            'shared',
            'unavailable',
            'Chủ đề khác',
            'Không trùng từ khóa'
        );

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/practice-contents?search=TRACH%20NHIEM&status=available')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $matching->id)
            ->assertJsonPath('meta.total', 1);
    }

    public function test_admin_can_create_shared_content_with_server_managed_fields(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/practice-contents', [
                'title' => 'Shared topic',
                'description' => 'Shared description',
                'guidance' => 'Shared guidance',
            ])->assertCreated()
            ->assertJsonPath('data.created_by', $admin->id)
            ->assertJsonPath('data.creator.id', $admin->id)
            ->assertJsonPath('data.creator.full_name', $admin->full_name)
            ->assertJsonMissingPath('data.creator.email')
            ->assertJsonMissingPath('data.creator.status')
            ->assertJsonPath('data.scope', 'shared')
            ->assertJsonPath('data.status', 'available');

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/practice-contents', [
                'title' => 'Invalid managed fields',
                'description' => 'Description',
                'created_by' => 999,
                'scope' => 'private',
                'status' => 'unavailable',
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['created_by', 'scope', 'status']);
    }

    public function test_any_admin_can_update_shared_content_without_changing_creator(): void
    {
        $creator = User::factory()->create(['role' => 'admin']);
        $otherAdmin = User::factory()->create(['role' => 'admin']);
        $content = $this->createContent($creator, 'shared');

        $this->actingAs($otherAdmin)
            ->patchJson("/api/v1/admin/practice-contents/$content->id", [
                'title' => 'Updated by another admin',
                'description' => 'Updated description',
                'guidance' => null,
            ])->assertOk()
            ->assertJsonPath('data.created_by', $creator->id)
            ->assertJsonPath('data.creator.id', $creator->id)
            ->assertJsonPath('data.creator.full_name', $creator->full_name)
            ->assertJsonPath('data.title', 'Updated by another admin');

        $this->actingAs($otherAdmin)
            ->patchJson("/api/v1/admin/practice-contents/$content->id", [
                'created_by' => $otherAdmin->id,
                'scope' => 'private',
                'status' => 'unavailable',
            ])->assertUnprocessable()
            ->assertJsonValidationErrors(['created_by', 'scope', 'status']);

        $this->assertDatabaseHas('practice_contents', [
            'id' => $content->id,
            'created_by' => $creator->id,
            'scope' => 'shared',
            'status' => 'available',
        ]);
    }

    public function test_admin_endpoints_do_not_expose_private_content(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $private = $this->createContent($admin, 'private');

        $this->actingAs($admin)
            ->getJson("/api/v1/admin/practice-contents/$private->id")
            ->assertNotFound();
        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/practice-contents/$private->id", [
                'title' => 'Hidden update',
            ])->assertNotFound();
        $this->actingAs($admin)
            ->patchJson(
                "/api/v1/admin/practice-contents/$private->id/status",
                ['status' => 'unavailable']
            )->assertNotFound();
    }

    public function test_unavailable_content_blocks_new_sessions_but_preserves_existing_snapshot(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $content = $this->createContent(
            $admin,
            'shared',
            'available',
            'Persistent topic'
        );

        $sessionId = $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])->assertCreated()
            ->json('data.id');

        $this->actingAs($admin)
            ->patchJson(
                "/api/v1/admin/practice-contents/$content->id/status",
                ['status' => 'unavailable']
            )->assertOk()
            ->assertJsonPath('data.status', 'unavailable');

        $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])->assertNotFound();

        $this->actingAs($user)
            ->getJson("/api/v1/practice-sessions/$sessionId")
            ->assertOk()
            ->assertJsonPath(
                'data.content_title_snapshot',
                'Persistent topic'
            );
    }

    private function createContent(
        User $creator,
        string $scope,
        string $status = 'available',
        string $title = 'Practice topic',
        string $description = 'Practice description'
    ): PracticeContent {
        $content = new PracticeContent;
        $content->creator()->associate($creator);
        $content->title = $title;
        $content->description = $description;
        $content->guidance = 'Practice guidance';
        $content->scope = $scope;
        $content->status = $status;
        $content->save();

        return $content;
    }
}
