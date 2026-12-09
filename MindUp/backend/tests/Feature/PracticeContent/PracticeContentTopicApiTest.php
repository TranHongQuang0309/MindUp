<?php

namespace Tests\Feature\PracticeContent;

use App\Models\ArgumentStructure;
use App\Models\PracticeContent;
use App\Models\Topic;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PracticeContentTopicApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_and_user_can_assign_active_topics_to_contents(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $education = $this->createTopic($admin, 'Giáo dục');
        $society = $this->createTopic($admin, 'Xã hội');
        $inactive = $this->createTopic($admin, 'Đã ẩn', 'inactive');
        $structure = $this->createStructure($admin);

        $this->actingAs($admin)
            ->postJson('/api/v1/admin/practice-contents', [
                'title' => 'Vai trò của trải nghiệm thực tế trong học tập',
                'description' => 'Trải nghiệm thực tế có thể giúp người học kết nối kiến thức với đời sống, nhưng cần được tổ chức phù hợp để không làm giảm thời gian dành cho kiến thức nền tảng.',
                'guidance' => 'Cân nhắc mục tiêu học tập, khả năng tiếp cận, cách đánh giá hiệu quả và những điều kiện cần thiết để hoạt động thực tế mang lại giá trị.',
                'topic_ids' => [$society->id, $education->id],
                'argument_structure_id' => $structure->id,
                'quality_confirmed' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.topics.0.id', $education->id)
            ->assertJsonPath('data.topics.1.id', $society->id);

        $contentId = $this->actingAs($user)
            ->postJson('/api/v1/my/practice-contents', [
                'title' => 'Nội dung cá nhân',
                'description' => 'Mô tả',
                'topic_ids' => [$education->id],
            ])
            ->assertCreated()
            ->assertJsonPath('data.topics.0.id', $education->id)
            ->json('data.id');

        $this->actingAs($user)
            ->patchJson("/api/v1/my/practice-contents/$contentId", [
                'title' => 'Chỉ sửa tiêu đề',
            ])
            ->assertOk()
            ->assertJsonPath('data.topics.0.id', $education->id);

        $this->actingAs($user)
            ->patchJson("/api/v1/my/practice-contents/$contentId", [
                'topic_ids' => [$society->id],
            ])
            ->assertOk()
            ->assertJsonCount(1, 'data.topics')
            ->assertJsonPath('data.topics.0.id', $society->id);

        $this->actingAs($user)
            ->postJson('/api/v1/my/practice-contents', [
                'title' => 'Không hợp lệ',
                'description' => 'Mô tả',
                'topic_ids' => [$inactive->id],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('topic_ids.0');
    }

    public function test_users_filter_available_contents_by_any_selected_topic(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $education = $this->createTopic($admin, 'Giáo dục');
        $technology = $this->createTopic($admin, 'Công nghệ');

        $sharedEducation = $this->createContent($admin, 'shared', 'Giáo dục');
        $sharedEducation->topics()->attach($education);
        $sharedTechnology = $this->createContent($admin, 'shared', 'Công nghệ');
        $sharedTechnology->topics()->attach($technology);
        $privateBoth = $this->createContent($user, 'private', 'Cá nhân');
        $privateBoth->topics()->attach([$education->id, $technology->id]);
        $otherPrivate = $this->createContent($otherUser, 'private', 'Không được xem');
        $otherPrivate->topics()->attach($education);

        $this->actingAs($user)
            ->getJson('/api/v1/practice-contents?topic_ids[]='.$education->id)
            ->assertOk()
            ->assertJsonPath('meta.total', 2)
            ->assertJsonFragment(['id' => $sharedEducation->id])
            ->assertJsonFragment(['id' => $privateBoth->id])
            ->assertJsonMissing(['title' => $sharedTechnology->title])
            ->assertJsonMissing(['title' => $otherPrivate->title]);

        $this->actingAs($user)
            ->getJson(
                '/api/v1/practice-contents?topic_ids[]='.$education->id.
                '&topic_ids[]='.$technology->id
            )
            ->assertOk()
            ->assertJsonPath('meta.total', 3);

        $this->actingAs($user)
            ->getJson('/api/v1/my/practice-contents?topic_ids[]='.$technology->id)
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $privateBoth->id);
    }

    public function test_random_selection_respects_topics_and_ownership(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $targetTopic = $this->createTopic($admin, 'Môi trường');
        $inactiveTopic = $this->createTopic($admin, 'Ẩn', 'inactive');
        $target = $this->createContent($admin, 'shared', 'Môi trường xanh');
        $target->topics()->attach($targetTopic);
        $otherPrivate = $this->createContent($otherUser, 'private', 'Riêng tư');
        $otherPrivate->topics()->attach($targetTopic);

        $this->actingAs($user)
            ->getJson('/api/v1/practice-contents/random?topic_ids[]='.$targetTopic->id)
            ->assertOk()
            ->assertJsonPath('data.id', $target->id)
            ->assertJsonPath('data.topics.0.id', $targetTopic->id);

        $this->actingAs($user)
            ->getJson('/api/v1/practice-contents/random?topic_ids[]='.$inactiveTopic->id)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('topic_ids.0');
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
        $topic->status = $status;
        $topic->save();

        return $topic;
    }

    private function createStructure(User $creator): ArgumentStructure
    {
        $structure = new ArgumentStructure;
        $structure->creator()->associate($creator);
        $structure->name = 'PREP';
        $structure->description = 'Trình bày quan điểm, lý do và minh chứng.';
        $structure->status = 'active';
        $structure->save();
        $structure->steps()->createMany([
            ['position' => 1, 'title' => 'Nêu quan điểm', 'prompt' => 'Bạn nghĩ gì?'],
            ['position' => 2, 'title' => 'Đưa lý do', 'prompt' => 'Vì sao bạn nghĩ như vậy?'],
        ]);

        return $structure;
    }

    private function createContent(
        User $creator,
        string $scope,
        string $title
    ): PracticeContent {
        $content = new PracticeContent;
        $content->creator()->associate($creator);
        $content->title = $title;
        $content->description = 'Mô tả';
        $content->guidance = null;
        $content->scope = $scope;
        $content->status = 'available';
        $content->save();

        return $content;
    }
}
