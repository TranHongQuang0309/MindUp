<?php

namespace Tests\Feature\PracticeContent;

use App\Models\PracticeContent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PracticeContentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_content_endpoints_require_an_active_verified_user(): void
    {
        $this->getJson('/api/v1/practice-contents')->assertUnauthorized();

        $unverified = User::factory()->unverified()->create();
        $this->actingAs($unverified)
            ->getJson('/api/v1/practice-contents')
            ->assertForbidden();

        $locked = User::factory()->create(['status' => 'locked']);
        $this->actingAs($locked)
            ->getJson('/api/v1/practice-contents')
            ->assertForbidden();
    }

    public function test_available_content_list_is_scoped_and_paginated(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        $shared = $this->createContent($other, 'shared', 'available');
        $ownPrivate = $this->createContent($user, 'private', 'available');
        $this->createContent($other, 'private', 'available');
        $this->createContent($user, 'private', 'unavailable');
        $this->createContent($other, 'shared', 'unavailable');

        $response = $this->actingAs($user)
            ->getJson('/api/v1/practice-contents?per_page=2')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonFragment([
                'creator' => [
                    'id' => $other->id,
                    'full_name' => $other->full_name,
                ],
            ])
            ->assertJsonMissingPath('data.0.creator.email')
            ->assertJsonMissingPath('data.0.creator.status');

        $ids = collect($response->json('data'))->pluck('id');

        $this->assertEqualsCanonicalizing(
            [$shared->id, $ownPrivate->id],
            $ids->all()
        );
    }

    public function test_content_details_and_random_selection_enforce_visibility(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $visible = $this->createContent($user, 'private', 'available');
        $hidden = $this->createContent($other, 'private', 'available');

        $this->actingAs($user)
            ->getJson("/api/v1/practice-contents/{$visible->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $visible->id);

        $this->actingAs($user)
            ->getJson("/api/v1/practice-contents/{$hidden->id}")
            ->assertNotFound();

        $this->actingAs($user)
            ->getJson('/api/v1/practice-contents/random')
            ->assertOk()
            ->assertJsonPath('data.id', $visible->id);
    }

    public function test_user_can_create_and_update_personal_content(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->postJson('/api/v1/my/practice-contents', [
                'title' => 'Quan điểm cá nhân',
                'description' => 'Mô tả nội dung',
                'guidance' => 'Gợi ý trình bày',
            ])
            ->assertCreated()
            ->assertJsonPath('data.scope', 'private')
            ->assertJsonPath('data.status', 'available')
            ->assertJsonPath('data.creator.id', $user->id)
            ->assertJsonPath('data.creator.full_name', $user->full_name)
            ->assertJsonMissingPath('data.creator.email');

        $contentId = $response->json('data.id');

        $this->assertDatabaseHas('practice_contents', [
            'id' => $contentId,
            'created_by' => $user->id,
            'scope' => 'private',
            'status' => 'available',
        ]);

        $this->actingAs($user)
            ->patchJson("/api/v1/my/practice-contents/{$contentId}", [
                'title' => 'Tiêu đề đã sửa',
                'guidance' => null,
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Tiêu đề đã sửa')
            ->assertJsonPath('data.guidance', null);

        $this->actingAs($user)
            ->patchJson("/api/v1/my/practice-contents/{$contentId}/status", [
                'status' => 'unavailable',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'unavailable');
    }

    public function test_personal_content_mutations_validate_input_and_ownership(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $otherContent = $this->createContent(
            $other,
            'private',
            'available'
        );

        $this->actingAs($user)
            ->postJson('/api/v1/my/practice-contents', [
                'title' => '',
                'description' => '',
                'scope' => 'shared',
                'status' => 'available',
                'created_by' => $other->id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'title',
                'description',
                'scope',
                'status',
                'created_by',
            ]);

        $this->actingAs($user)
            ->patchJson(
                "/api/v1/my/practice-contents/{$otherContent->id}",
                ['title' => 'Không được phép']
            )
            ->assertNotFound();

        $this->actingAs($user)
            ->patchJson(
                "/api/v1/my/practice-contents/{$otherContent->id}/status",
                ['status' => 'unavailable']
            )
            ->assertNotFound();
    }

    private function createContent(
        User $creator,
        string $scope,
        string $status
    ): PracticeContent {
        $content = new PracticeContent;
        $content->creator()->associate($creator);
        $content->title = fake()->sentence();
        $content->description = fake()->paragraph();
        $content->guidance = null;
        $content->scope = $scope;
        $content->status = $status;
        $content->save();

        return $content;
    }
}
