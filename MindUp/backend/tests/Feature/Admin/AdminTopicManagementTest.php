<?php

namespace Tests\Feature\Admin;

use App\Models\Topic;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTopicManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_verified_active_admin_can_manage_topics(): void
    {
        $user = User::factory()->create();
        $unverifiedAdmin = User::factory()->unverified()->create([
            'role' => 'admin',
        ]);
        $lockedAdmin = User::factory()->create([
            'role' => 'admin',
            'status' => 'locked',
        ]);

        $this->getJson('/api/v1/admin/topics')->assertUnauthorized();
        $this->actingAs($user)
            ->getJson('/api/v1/admin/topics')
            ->assertForbidden();
        $this->actingAs($unverifiedAdmin)
            ->getJson('/api/v1/admin/topics')
            ->assertForbidden();
        $this->actingAs($lockedAdmin)
            ->getJson('/api/v1/admin/topics')
            ->assertForbidden();
    }

    public function test_admin_can_create_view_update_and_filter_topics(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $created = $this->actingAs($admin)
            ->postJson('/api/v1/admin/topics', [
                'name' => 'Giáo dục',
                'description' => 'Các vấn đề trong học tập và giáo dục.',
            ])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Giáo dục')
            ->assertJsonPath('data.slug', 'giao-duc')
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.created_by', $admin->id)
            ->assertJsonPath('data.creator.id', $admin->id)
            ->assertJsonMissingPath('data.creator.email')
            ->json('data');

        $topicId = $created['id'];

        $this->actingAs($admin)
            ->getJson("/api/v1/admin/topics/$topicId")
            ->assertOk()
            ->assertJsonPath('data.name', 'Giáo dục');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/topics/$topicId", [
                'name' => 'Đời sống sinh viên',
                'description' => null,
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Đời sống sinh viên')
            ->assertJsonPath('data.slug', 'doi-song-sinh-vien')
            ->assertJsonPath('data.description', null)
            ->assertJsonPath('data.created_by', $admin->id);

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/topics/$topicId/status", [
                'status' => 'inactive',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'inactive');

        $this->actingAs($admin)
            ->getJson('/api/v1/admin/topics?search=Sinh%20viên&status=inactive&per_page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $topicId)
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('meta.per_page', 1);
    }

    public function test_topic_server_managed_fields_and_duplicate_names_are_rejected(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $this->createTopic($admin, 'Công nghệ');

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/topics', [
                'name' => 'Công nghệ',
                'slug' => 'custom-slug',
                'status' => 'inactive',
                'created_by' => 999,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'name',
                'slug',
                'status',
                'created_by',
            ]);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/topics', [
                'name' => 'CONG NGHE',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('name');

        $topic = $this->createTopic($admin, 'Xã hội');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/topics/$topic->id", [
                'status' => 'inactive',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('status');

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/topics/$topic->id/status", [
                'name' => 'Tên bị cấm',
                'status' => 'inactive',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('name');
    }

    public function test_topic_status_no_op_does_not_change_updated_at(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $topic = $this->createTopic($admin, 'Môi trường');
        $updatedAt = $topic->updated_at;

        $this->travel(2)->minutes();

        $this->actingAs($admin)
            ->patchJson("/api/v1/admin/topics/$topic->id/status", [
                'status' => 'active',
            ])
            ->assertOk();

        $this->assertTrue($topic->fresh()->updated_at->equalTo($updatedAt));
    }

    public function test_users_only_receive_active_topics_without_admin_data(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $active = $this->createTopic($admin, 'Giáo dục');
        $inactive = $this->createTopic($admin, 'Đã ẩn', 'inactive');

        $this->getJson('/api/v1/topics')->assertUnauthorized();

        $this->actingAs($user)
            ->getJson('/api/v1/topics')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $active->id)
            ->assertJsonMissingPath('data.0.created_by')
            ->assertJsonMissingPath('data.0.creator');

        $this->assertNotSame($active->id, $inactive->id);
    }

    private function createTopic(
        User $creator,
        string $name,
        string $status = 'active'
    ): Topic {
        $topic = new Topic;
        $topic->creator()->associate($creator);
        $topic->name = $name;
        $topic->slug = str($name)->slug()->toString();
        $topic->description = null;
        $topic->status = $status;
        $topic->save();

        return $topic;
    }
}
