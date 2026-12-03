<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexAdminPracticeContentRequest;
use App\Http\Requests\PracticeContent\StorePersonalPracticeContentRequest;
use App\Http\Requests\PracticeContent\UpdatePersonalPracticeContentRequest;
use App\Http\Requests\PracticeContent\UpdatePersonalPracticeContentStatusRequest;
use App\Http\Resources\AdminPracticeContentResource;
use App\Models\PracticeContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PracticeContentController extends Controller
{
    private const VIETNAMESE_ACCENTED = 'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';

    private const VIETNAMESE_ASCII = 'aaaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiioooooooooooooooooouuuuuuuuuuuyyyyyd';

    public function index(
        IndexAdminPracticeContentRequest $request
    ): AnonymousResourceCollection {
        $data = $request->validated();
        $perPage = (int) ($data['per_page'] ?? 12);

        $contents = PracticeContent::query()
            ->where('scope', 'shared')
            ->with(['creator:id,full_name', 'topics', 'argumentStructure.steps'])
            ->when(
                ($data['search'] ?? '') !== '',
                function (Builder $query) use ($data): void {
                    $search = Str::ascii(mb_strtolower($data['search']));

                    $query->whereRaw(
                        "translate(lower(coalesce(title, '') || ' ' || coalesce(description, '')), ?, ?) like ?",
                        [
                            self::VIETNAMESE_ACCENTED,
                            self::VIETNAMESE_ASCII,
                            '%'.$search.'%',
                        ]
                    );
                }
            )
            ->when(
                isset($data['status']),
                fn (Builder $query) => $query->where(
                    'status',
                    $data['status']
                )
            )
            ->when(
                ! empty($data['topic_ids']),
                fn (Builder $query) => $query->whereHas(
                    'topics',
                    fn (Builder $query) => $query->whereIn(
                        'topics.id',
                        $data['topic_ids']
                    )
                )
            )
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return AdminPracticeContentResource::collection($contents);
    }

    public function show(int $contentId): AdminPracticeContentResource
    {
        return new AdminPracticeContentResource(
            $this->findSharedContent($contentId)
        );
    }

    public function store(
        StorePersonalPracticeContentRequest $request
    ): JsonResponse {
        $data = $request->validated();

        $content = DB::transaction(function () use ($request, $data): PracticeContent {
            $content = new PracticeContent;
            $content->creator()->associate($request->user());
            $content->title = $data['title'];
            $content->description = $data['description'];
            $content->guidance = $data['guidance'] ?? null;
            $content->argumentStructure()->associate(
                $data['argument_structure_id'] ?? null
            );
            $content->scope = 'shared';
            $content->status = 'available';
            $content->save();
            $content->topics()->sync($data['topic_ids'] ?? []);

            return $content->load([
                'creator:id,full_name',
                'topics',
                'argumentStructure.steps',
            ]);
        });

        return (new AdminPracticeContentResource($content))
            ->additional([
                'message' => 'Tạo nội dung luyện tập dùng chung thành công.',
            ])
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        UpdatePersonalPracticeContentRequest $request,
        int $contentId
    ): JsonResponse {
        $data = $request->safe()->only([
            'title',
            'description',
            'guidance',
        ]);
        $topicIds = $request->validated('topic_ids');
        $replaceStructure = $request->has('argument_structure_id');
        $structureId = $request->validated('argument_structure_id');

        $content = DB::transaction(function () use (
            $contentId,
            $data,
            $topicIds,
            $replaceStructure,
            $structureId
        ): PracticeContent {
            $content = $this->lockSharedContent($contentId);
            $content->fill($data);

            if ($content->isDirty()) {
                $content->save();
            }

            if ($topicIds !== null) {
                $content->topics()->sync($topicIds);
            }

            if ($replaceStructure) {
                $content->argumentStructure()->associate($structureId);

                if ($content->isDirty('argument_structure_id')) {
                    $content->save();
                }
            }

            return $content->load(['topics', 'argumentStructure.steps']);
        });

        return (new AdminPracticeContentResource($content))
            ->additional([
                'message' => 'Cập nhật nội dung luyện tập dùng chung thành công.',
            ])
            ->response();
    }

    public function updateStatus(
        UpdatePersonalPracticeContentStatusRequest $request,
        int $contentId
    ): JsonResponse {
        $status = $request->validated('status');

        $content = DB::transaction(function () use (
            $contentId,
            $status
        ): PracticeContent {
            $content = $this->lockSharedContent($contentId);
            $content->status = $status;

            if ($content->isDirty('status')) {
                $content->save();
            }

            return $content;
        });

        return (new AdminPracticeContentResource($content))
            ->additional([
                'message' => 'Cập nhật trạng thái nội dung dùng chung thành công.',
            ])
            ->response();
    }

    private function findSharedContent(int $contentId): PracticeContent
    {
        return PracticeContent::query()
            ->where('scope', 'shared')
            ->with(['creator:id,full_name', 'topics', 'argumentStructure.steps'])
            ->findOrFail($contentId);
    }

    private function lockSharedContent(int $contentId): PracticeContent
    {
        return PracticeContent::query()
            ->where('scope', 'shared')
            ->with(['creator:id,full_name', 'topics', 'argumentStructure.steps'])
            ->lockForUpdate()
            ->findOrFail($contentId);
    }
}
