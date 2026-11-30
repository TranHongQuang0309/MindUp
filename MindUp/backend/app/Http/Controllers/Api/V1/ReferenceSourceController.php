<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReferenceSource\DeleteReferenceSourceRequest;
use App\Http\Requests\ReferenceSource\StoreReferenceSourceRequest;
use App\Http\Requests\ReferenceSource\UpdateReferenceSourceRequest;
use App\Http\Resources\ReferenceSourceResource;
use App\Models\PracticeSession;
use App\Models\ReferenceSource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class ReferenceSourceController extends Controller
{
    public function index(
        Request $request,
        int $sessionId
    ): AnonymousResourceCollection {
        $session = $this->findOwnedSession(
            $sessionId,
            $request->user()->id
        );

        return ReferenceSourceResource::collection(
            $session->referenceSources()->orderBy('id')->get()
        );
    }

    public function store(
        StoreReferenceSourceRequest $request,
        int $sessionId
    ): JsonResponse {
        $data = $request->validated();

        [$source, $revision] = DB::transaction(function () use (
            $request,
            $sessionId,
            $data
        ): array {
            $session = $this->lockOwnedSession(
                $sessionId,
                $request->user()->id,
                (int) $data['revision']
            );

            $source = new ReferenceSource;
            $source->practiceSession()->associate($session);
            $source->source_name = $data['source_name'];
            $source->url = $data['url'] ?? null;
            $source->citation = $data['citation'] ?? null;
            $source->save();

            return [$source, $this->touchSession($session)];
        });

        return (new ReferenceSourceResource($source))
            ->additional([
                'message' => 'Thêm tài liệu tham khảo thành công.',
                'meta' => ['session_revision' => $revision],
            ])
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        UpdateReferenceSourceRequest $request,
        int $sessionId,
        int $sourceId
    ): JsonResponse {
        $data = $request->validated();

        [$source, $revision] = DB::transaction(function () use (
            $request,
            $sessionId,
            $sourceId,
            $data
        ): array {
            $session = $this->lockOwnedSession(
                $sessionId,
                $request->user()->id,
                (int) $data['revision']
            );
            $source = $session->referenceSources()->findOrFail($sourceId);
            $source->source_name = $data['source_name'];
            $source->url = $data['url'] ?? null;
            $source->citation = $data['citation'] ?? null;
            $source->save();

            return [$source, $this->touchSession($session)];
        });

        return (new ReferenceSourceResource($source))
            ->additional([
                'message' => 'Cập nhật tài liệu tham khảo thành công.',
                'meta' => ['session_revision' => $revision],
            ])
            ->response();
    }

    public function destroy(
        DeleteReferenceSourceRequest $request,
        int $sessionId,
        int $sourceId
    ): JsonResponse {
        $data = $request->validated();

        $revision = DB::transaction(function () use (
            $request,
            $sessionId,
            $sourceId,
            $data
        ): int {
            $session = $this->lockOwnedSession(
                $sessionId,
                $request->user()->id,
                (int) $data['revision']
            );
            $session->referenceSources()->findOrFail($sourceId)->delete();

            return $this->touchSession($session);
        });

        return response()->json([
            'message' => 'Xóa tài liệu tham khảo thành công.',
            'data' => ['session_revision' => $revision],
        ]);
    }

    private function findOwnedSession(
        int $sessionId,
        int $userId
    ): PracticeSession {
        return PracticeSession::query()
            ->where('user_id', $userId)
            ->findOrFail($sessionId);
    }

    private function lockOwnedSession(
        int $sessionId,
        int $userId,
        int $expectedRevision
    ): PracticeSession {
        $session = PracticeSession::query()
            ->where('user_id', $userId)
            ->lockForUpdate()
            ->findOrFail($sessionId);

        if ($session->revision !== $expectedRevision) {
            abort(409, 'Phiên đã được cập nhật từ một yêu cầu khác.');
        }

        return $session;
    }

    private function touchSession(PracticeSession $session): int
    {
        $session->revision++;
        $session->last_saved_at = now();
        $session->save();

        return $session->revision;
    }
}
