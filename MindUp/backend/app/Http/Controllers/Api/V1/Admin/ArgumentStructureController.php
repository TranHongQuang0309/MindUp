<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ArgumentStructure\IndexAdminArgumentStructureRequest;
use App\Http\Requests\ArgumentStructure\StoreArgumentStructureRequest;
use App\Http\Requests\ArgumentStructure\UpdateArgumentStructureRequest;
use App\Http\Requests\ArgumentStructure\UpdateArgumentStructureStatusRequest;
use App\Http\Resources\AdminArgumentStructureResource;
use App\Models\ArgumentStructure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class ArgumentStructureController extends Controller
{
    public function index(
        IndexAdminArgumentStructureRequest $request
    ): AnonymousResourceCollection {
        $data = $request->validated();

        $structures = ArgumentStructure::query()
            ->with(['creator:id,full_name', 'steps'])
            ->when(
                ($data['search'] ?? '') !== '',
                fn (Builder $query) => $query->where(
                    fn (Builder $query) => $query
                        ->whereRaw('lower(name) like ?', ['%'.mb_strtolower($data['search']).'%'])
                        ->orWhereRaw("lower(coalesce(description, '')) like ?", ['%'.mb_strtolower($data['search']).'%'])
                )
            )
            ->when(isset($data['status']), fn (Builder $query) => $query->where('status', $data['status']))
            ->orderBy('name')
            ->paginate((int) ($data['per_page'] ?? 12))
            ->withQueryString();

        return AdminArgumentStructureResource::collection($structures);
    }

    public function show(int $structureId): AdminArgumentStructureResource
    {
        return new AdminArgumentStructureResource($this->findStructure($structureId));
    }

    public function store(StoreArgumentStructureRequest $request): JsonResponse
    {
        $data = $request->validated();

        $structure = DB::transaction(function () use ($request, $data): ArgumentStructure {
            $structure = new ArgumentStructure;
            $structure->creator()->associate($request->user());
            $structure->name = $data['name'];
            $structure->description = $data['description'] ?? null;
            $structure->status = 'active';
            $structure->save();
            $this->replaceSteps($structure, $data['steps']);

            return $structure->load(['creator:id,full_name', 'steps']);
        });

        return (new AdminArgumentStructureResource($structure))
            ->additional(['message' => 'Tạo cấu trúc lập luận thành công.'])
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        UpdateArgumentStructureRequest $request,
        int $structureId
    ): JsonResponse {
        $data = $request->safe()->only(['name', 'description', 'steps']);

        $structure = DB::transaction(function () use ($structureId, $data): ArgumentStructure {
            $structure = $this->lockStructure($structureId);
            $structure->fill(collect($data)->except('steps')->all());

            if ($structure->isDirty()) {
                $structure->save();
            }

            if (array_key_exists('steps', $data)) {
                $this->replaceSteps($structure, $data['steps']);
            }

            return $structure->load('steps');
        });

        return (new AdminArgumentStructureResource($structure))
            ->additional(['message' => 'Cập nhật cấu trúc lập luận thành công.'])
            ->response();
    }

    public function updateStatus(
        UpdateArgumentStructureStatusRequest $request,
        int $structureId
    ): JsonResponse {
        $structure = DB::transaction(function () use ($request, $structureId): ArgumentStructure {
            $structure = $this->lockStructure($structureId);
            $structure->status = $request->validated('status');

            if ($structure->isDirty('status')) {
                $structure->save();
            }

            return $structure;
        });

        return (new AdminArgumentStructureResource($structure))
            ->additional(['message' => 'Cập nhật trạng thái cấu trúc lập luận thành công.'])
            ->response();
    }

    /** @param array<int, array{title: string, prompt: string}> $steps */
    private function replaceSteps(ArgumentStructure $structure, array $steps): void
    {
        $structure->steps()->delete();
        $structure->steps()->createMany(collect($steps)
            ->values()
            ->map(fn (array $step, int $index) => [
                'position' => $index + 1,
                'title' => $step['title'],
                'prompt' => $step['prompt'],
            ])
            ->all());
        $structure->touch();
    }

    private function findStructure(int $structureId): ArgumentStructure
    {
        return ArgumentStructure::query()
            ->with(['creator:id,full_name', 'steps'])
            ->findOrFail($structureId);
    }

    private function lockStructure(int $structureId): ArgumentStructure
    {
        return ArgumentStructure::query()
            ->with(['creator:id,full_name', 'steps'])
            ->lockForUpdate()
            ->findOrFail($structureId);
    }
}
