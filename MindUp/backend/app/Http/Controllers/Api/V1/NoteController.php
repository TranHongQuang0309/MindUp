<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Note\DeleteNoteRequest;
use App\Http\Requests\Note\StoreNoteRequest;
use App\Http\Requests\Note\UpdateNoteRequest;
use App\Http\Resources\NoteResource;
use App\Models\Note;
use App\Models\PracticeSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class NoteController extends Controller
{
    public function index(
        Request $request,
        int $sessionId
    ): AnonymousResourceCollection {
        $session = $this->findOwnedSession(
            $sessionId,
            $request->user()->id
        );

        return NoteResource::collection(
            $session->notes()->orderBy('id')->get()
        );
    }

    public function store(
        StoreNoteRequest $request,
        int $sessionId
    ): JsonResponse {
        $data = $request->validated();

        [$note, $revision] = DB::transaction(function () use (
            $request,
            $sessionId,
            $data
        ): array {
            $session = $this->lockOwnedSession(
                $sessionId,
                $request->user()->id,
                (int) $data['revision']
            );

            $note = new Note;
            $note->practiceSession()->associate($session);
            $note->body = $data['body'];
            $note->save();

            return [$note, $this->touchSession($session)];
        });

        return (new NoteResource($note))
            ->additional([
                'message' => 'Thêm ghi chú thành công.',
                'meta' => ['session_revision' => $revision],
            ])
            ->response()
            ->setStatusCode(201);
    }

    public function update(
        UpdateNoteRequest $request,
        int $sessionId,
        int $noteId
    ): JsonResponse {
        $data = $request->validated();

        [$note, $revision] = DB::transaction(function () use (
            $request,
            $sessionId,
            $noteId,
            $data
        ): array {
            $session = $this->lockOwnedSession(
                $sessionId,
                $request->user()->id,
                (int) $data['revision']
            );
            $note = $session->notes()->findOrFail($noteId);
            $note->body = $data['body'];
            $note->save();

            return [$note, $this->touchSession($session)];
        });

        return (new NoteResource($note))
            ->additional([
                'message' => 'Cập nhật ghi chú thành công.',
                'meta' => ['session_revision' => $revision],
            ])
            ->response();
    }

    public function destroy(
        DeleteNoteRequest $request,
        int $sessionId,
        int $noteId
    ): JsonResponse {
        $data = $request->validated();

        $revision = DB::transaction(function () use (
            $request,
            $sessionId,
            $noteId,
            $data
        ): int {
            $session = $this->lockOwnedSession(
                $sessionId,
                $request->user()->id,
                (int) $data['revision']
            );
            $session->notes()->findOrFail($noteId)->delete();

            return $this->touchSession($session);
        });

        return response()->json([
            'message' => 'Xóa ghi chú thành công.',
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
