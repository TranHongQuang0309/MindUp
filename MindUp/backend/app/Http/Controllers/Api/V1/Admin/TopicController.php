<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Topic\IndexAdminTopicRequest;
use App\Http\Requests\Topic\StoreTopicRequest;
use App\Http\Requests\Topic\UpdateTopicRequest;
use App\Http\Requests\Topic\UpdateTopicStatusRequest;
use App\Http\Resources\AdminTopicResource;
use App\Models\Topic;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class TopicController extends Controller
{
    public function index(
        IndexAdminTopicRequest $request
    ): AnonymousResourceCollection {
        $data = $request->validated();
        $perPage = (int) ($data['per_page'] ?? 12);

        $topics = Topic::query()
            ->with('creator:id,full_name')
            ->when(
                ($data['search'] ?? '') !== '',
                fn (Builder $query) => $query->where(
                    fn (Builder $query) => $query
                        ->whereRaw('lower(name) like ?', [
                            '%'.mb_strtolower($data['search']).'%',
                        ])
                        ->orWhereRaw("lower(coalesce(description, '')) like ?", [
                            '%'.mb_strtolower($data['search']).'%',
                        ])
                )
            )
            ->when(
                isset($data['status']),
                fn (Builder $query) => $query->where('status', $data['status'])
            )
            ->orderBy('name')
            ->orderBy('id')
            ->paginate($perPage)
            ->withQueryString();

        return AdminTopicResource::collection($topics);
    }

    public function show(int $topicId): AdminTopicResource
    {
        return new AdminTopicResource($this->findTopic($topicId));
    }

    public function store(StoreTopicRequest $request): JsonResponse
    {
        $data = $request->validated();

        $topic = new Topic;
        $topic->creator()->associate($request->user());
        $topic->name = $data['name'];
        $topic->slug = Str::slug($data['name']);
        $topic->description = $data['description'] ?? null;
        $topic->status = 'active';
        $topic->save();

        return (new AdminTopicResource($topic->load('creator:id,full_name')))
            ->additional(['message' => 'Tạo chủ đề thành công.'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        UpdateTopicRequest $request,
        int $topicId
    ): JsonResponse {
        $data = $request->safe()->only(['name', 'description']);

        $topic = DB::transaction(function () use ($topicId, $data): Topic {
            $topic = $this->lockTopic($topicId);
            $topic->fill($data);

            if (array_key_exists('name', $data)) {
                $topic->slug = Str::slug($data['name']);
            }

            if ($topic->isDirty()) {
                $topic->save();
            }

            return $topic;
        });

        return (new AdminTopicResource($topic))
            ->additional(['message' => 'Cập nhật chủ đề thành công.'])
            ->response();
    }

    public function updateStatus(
        UpdateTopicStatusRequest $request,
        int $topicId
    ): JsonResponse {
        $status = $request->validated('status');

        $topic = DB::transaction(function () use ($topicId, $status): Topic {
            $topic = $this->lockTopic($topicId);
            $topic->status = $status;

            if ($topic->isDirty('status')) {
                $topic->save();
            }

            return $topic;
        });

        return (new AdminTopicResource($topic))
            ->additional(['message' => 'Cập nhật trạng thái chủ đề thành công.'])
            ->response();
    }

    private function findTopic(int $topicId): Topic
    {
        return Topic::query()
            ->with('creator:id,full_name')
            ->findOrFail($topicId);
    }

    private function lockTopic(int $topicId): Topic
    {
        return Topic::query()
            ->with('creator:id,full_name')
            ->lockForUpdate()
            ->findOrFail($topicId);
    }
}
