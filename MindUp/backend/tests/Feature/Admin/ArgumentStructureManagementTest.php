<?php

namespace Tests\Feature\Admin;

use App\Models\ArgumentStructure;
use App\Models\PracticeContent;
use App\Models\Topic;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ArgumentStructureManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_manages_ordered_structures_and_users_only_list_active_ones(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();

        $structureId = $this->actingAs($admin)
            ->postJson('/api/v1/admin/argument-structures', [
                'name' => 'Quan điểm và minh chứng',
                'description' => 'Xây dựng một quan điểm có căn cứ.',
                'steps' => [
                    ['title' => 'Nêu quan điểm', 'prompt' => 'Bạn nghĩ gì?'],
                    ['title' => 'Đưa minh chứng', 'prompt' => 'Điều gì hỗ trợ ý kiến?'],
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.created_by', $admin->id)
            ->assertJsonPath('data.steps.0.position', 1)
            ->assertJsonPath('data.steps.1.position', 2)
            ->assertJsonMissingPath('data.creator.email')
            ->json('data.id');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/argument-structures/$structureId", [
                'description' => null,
                'steps' => [
                    ['title' => 'Mở bài', 'prompt' => 'Giới thiệu vấn đề.'],
                    ['title' => 'Thân bài', 'prompt' => 'Phát triển lập luận.'],
                    ['title' => 'Kết luận', 'prompt' => 'Khép lại quan điểm.'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('data.description', null)
            ->assertJsonCount(3, 'data.steps')
            ->assertJsonPath('data.steps.2.position', 3);

        $this->actingAs($user)
            ->getJson('/api/v1/argument-structures')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $structureId)
            ->assertJsonMissingPath('data.0.created_by');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/argument-structures/$structureId/status", [
                'status' => 'inactive',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'inactive');

        $this->actingAs($user)
            ->getJson('/api/v1/argument-structures')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_structure_validation_and_admin_authorization_are_enforced(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();

        $this->getJson('/api/v1/admin/argument-structures')->assertUnauthorized();
        $this->actingAs($user)
            ->getJson('/api/v1/admin/argument-structures')
            ->assertForbidden();

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/argument-structures', [
                'name' => 'Thiếu bước',
                'steps' => [],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('steps');

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/argument-structures', [
                'name' => 'Tự gán dữ liệu',
                'status' => 'inactive',
                'created_by' => $user->id,
                'steps' => [[
                    'title' => 'Bước',
                    'prompt' => 'Câu hỏi',
                    'position' => 9,
                ]],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'status',
                'created_by',
                'steps.0.position',
            ]);
    }

    public function test_content_uses_active_structure_and_session_preserves_snapshot(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $structure = $this->createStructure($admin);
        $topic = new Topic;
        $topic->creator()->associate($admin);
        $topic->name = 'Giáo dục';
        $topic->slug = 'giao-duc';
        $topic->status = 'active';
        $topic->save();

        $contentId = $this->actingAs($admin)
            ->postJson('/api/v1/admin/practice-contents', [
                'title' => 'Sinh viên và việc làm thêm',
                'description' => 'Việc làm thêm mang lại trải nghiệm và thu nhập cho sinh viên, nhưng cũng có thể ảnh hưởng đến thời gian học tập, sức khỏe và kết quả đào tạo.',
                'guidance' => 'Cân nhắc lợi ích, rủi ro, điều kiện phù hợp và trách nhiệm của sinh viên khi lựa chọn công việc làm thêm.',
                'topic_ids' => [$topic->id],
                'argument_structure_id' => $structure->id,
                'quality_confirmed' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.argument_structure.id', $structure->id)
            ->assertJsonPath('data.argument_structure.steps.0.title', 'Nêu quan điểm')
            ->json('data.id');

        $sessionId = $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $contentId,
            ])
            ->assertCreated()
            ->assertJsonPath('data.argument_structure_snapshot.name', 'PREP')
            ->assertJsonPath(
                'data.argument_structure_snapshot.steps.0.title',
                'Nêu quan điểm'
            )
            ->json('data.id');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/argument-structures/$structure->id", [
                'name' => 'Cấu trúc đã sửa',
                'steps' => [[
                    'title' => 'Bước mới',
                    'prompt' => 'Hướng dẫn mới',
                ]],
            ])
            ->assertOk();

        $this->actingAs($user)
            ->getJson("/api/v1/practice-sessions/$sessionId")
            ->assertOk()
            ->assertJsonPath('data.argument_structure_snapshot.name', 'PREP')
            ->assertJsonPath(
                'data.argument_structure_snapshot.steps.0.title',
                'Nêu quan điểm'
            );
    }

    public function test_inactive_structure_cannot_be_newly_assigned_but_existing_content_remains_usable(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $structure = $this->createStructure($admin);
        $content = $this->createContent($admin, $structure);
        $structure->status = 'inactive';
        $structure->save();

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/practice-contents', [
                'title' => 'Không hợp lệ',
                'description' => 'Mô tả',
                'argument_structure_id' => $structure->id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('argument_structure_id');

        $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])
            ->assertCreated()
            ->assertJsonPath('data.argument_structure_snapshot.name', 'PREP');
    }

    private function createStructure(User $creator): ArgumentStructure
    {
        $structure = new ArgumentStructure;
        $structure->creator()->associate($creator);
        $structure->name = 'PREP';
        $structure->description = 'Cấu trúc tham khảo.';
        $structure->status = 'active';
        $structure->save();
        $structure->steps()->createMany([
            ['position' => 1, 'title' => 'Nêu quan điểm', 'prompt' => 'Bạn nghĩ gì?'],
            ['position' => 2, 'title' => 'Đưa lý do', 'prompt' => 'Vì sao?'],
        ]);

        return $structure;
    }

    private function createContent(
        User $creator,
        ArgumentStructure $structure
    ): PracticeContent {
        $content = new PracticeContent;
        $content->creator()->associate($creator);
        $content->argumentStructure()->associate($structure);
        $content->title = 'Nội dung cũ';
        $content->description = 'Mô tả';
        $content->scope = 'shared';
        $content->status = 'available';
        $content->save();

        return $content;
    }
}
