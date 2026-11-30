<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\AudioRecordingResource;
use App\Services\Transcription\RequestTranscriptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AudioTranscriptionController extends Controller
{
    public function store(
        Request $request,
        int $sessionId,
        int $recordingId,
        RequestTranscriptionService $service
    ): JsonResponse {
        $request->validate([
            'audio' => ['prohibited'],
            'storage_path' => ['prohibited'],
            'transcript' => ['prohibited'],
        ]);

        $recording = $service->request($request->user(), $sessionId, $recordingId);
        $status = $recording->transcription_status === 'completed' ? 200 : 202;

        return (new AudioRecordingResource($recording))
            ->additional(['message' => $status === 200
                ? 'Bản chép lời đã hoàn tất.'
                : 'Yêu cầu chuyển giọng nói đã được tiếp nhận.'])
            ->response()->setStatusCode($status);
    }

    public function show(
        Request $request,
        int $sessionId,
        int $recordingId,
        RequestTranscriptionService $service
    ): AudioRecordingResource {
        return new AudioRecordingResource(
            $service->findOwned($request->user()->id, $sessionId, $recordingId)
        );
    }
}
