<?php

namespace Tests\Feature\Admin;

use App\Models\ArgumentStructure;
use App\Models\PracticeContent;
use App\Models\Topic;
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
        [$topic, $structure] = $this->createClassification($admin);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/practice-contents', [
                'title' => 'Có nên giới hạn điện thoại trong giờ học đại học?',
                'description' => 'Điện thoại hỗ trợ tra cứu và kết nối, nhưng cũng có thể làm giảm sự tập trung trong lớp học. Hãy cân nhắc cách áp dụng phù hợp.',
                'guidance' => 'Cân nhắc lợi ích, hạn chế, những đối tượng chịu ảnh hưởng, trường hợp ngoại lệ và điều kiện để một quy định có thể áp dụng công bằng.',
                'topic_ids' => [$topic->id],
                'argument_structure_id' => $structure->id,
                'quality_checklist' => $this->qualityChecklist(),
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
        [$topic, $structure] = $this->createClassification($otherAdmin);
        $content = $this->createContent($creator, 'shared');

        $this->actingAs($otherAdmin)
            ->patchJson("/api/v1/admin/practice-contents/$content->id", [
                'title' => 'Có nên ưu tiên trải nghiệm thực tế trong đại học?',
                'description' => 'Hoạt động thực tế giúp sinh viên làm quen với môi trường làm việc, nhưng cũng có thể ảnh hưởng đến thời gian dành cho kiến thức nền tảng.',
                'guidance' => 'Cân nhắc mục tiêu đào tạo, thời lượng học tập, khả năng tiếp cận cơ hội và cách đánh giá hiệu quả của trải nghiệm thực tế.',
                'topic_ids' => [$topic->id],
                'argument_structure_id' => $structure->id,
                'quality_checklist' => $this->qualityChecklist(),
            ])->assertOk()
            ->assertJsonPath('data.created_by', $creator->id)
            ->assertJsonPath('data.creator.id', $creator->id)
            ->assertJsonPath('data.creator.full_name', $creator->full_name)
            ->assertJsonPath('data.title', 'Có nên ưu tiên trải nghiệm thực tế trong đại học?');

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

    public function test_shared_content_must_meet_the_quality_template(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/practice-contents', [
                'title' => 'Quá ngắn',
                'description' => 'Xem thêm https://example.com.',
                'guidance' => 'Tham khảo www.example.com.',
                'topic_ids' => [],
                'argument_structure_id' => null,
                'quality_checklist' => [
                    'title_is_neutral' => true,
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'title',
                'description',
                'guidance',
                'topic_ids',
                'argument_structure_id',
                'quality_checklist.context_is_accurate',
            ]);
    }

    public function test_restoring_shared_content_requires_quality_confirmation(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $content = $this->createContent($admin, 'shared', 'unavailable');

        $url = "/api/v1/admin/practice-contents/$content->id/status";

        $this->actingAs($admin)
            ->patchJson($url, ['status' => 'available'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('quality_checklist');

        $this->actingAs($admin)
            ->patchJson($url, [
                'status' => 'available',
                'quality_checklist' => $this->qualityChecklist(),
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'available');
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

    /**
     * @return array{Topic, ArgumentStructure}
     */
    private function createClassification(User $creator): array
    {
        $topic = new Topic;
        $topic->creator()->associate($creator);
        $topic->name = 'Giáo dục và học tập';
        $topic->slug = 'giao-duc-va-hoc-tap-'.$creator->id;
        $topic->description = 'Các vấn đề về học tập và đào tạo.';
        $topic->status = 'active';
        $topic->save();

        $structure = new ArgumentStructure;
        $structure->creator()->associate($creator);
        $structure->name = 'Luận điểm và phản biện';
        $structure->description = 'Phát triển luận điểm, bằng chứng và phản biện.';
        $structure->status = 'active';
        $structure->save();

        return [$topic, $structure];
    }

    /**
     * @return array<string, bool>
     */
    private function qualityChecklist(): array
    {
        return [
            'title_is_neutral' => true,
            'context_is_accurate' => true,
            'guidance_supports_thinking' => true,
            'classification_is_appropriate' => true,
            'sources_are_verified' => true,
            'language_and_rights_are_safe' => true,
        ];
    }
}
