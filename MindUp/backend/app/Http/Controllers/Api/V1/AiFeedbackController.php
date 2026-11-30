<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\AiFeedbackResource;
use App\Services\AI\RequestAiFeedbackService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiFeedbackController extends Controller
{
    public function store(Request $request, int $sessionId, int $versionId, RequestAiFeedbackService $service): JsonResponse
    {
        $request->validate([
            'input_text' => ['prohibited'],
            'questions' => ['prohibited'],
            'argument_version_id' => ['prohibited'],
        ]);
        $feedback = $service->request($request->user(), $sessionId, $versionId);
        $status = $feedback->status === 'completed' ? 200 : 202;

        return (new AiFeedbackResource($feedback))->response()->setStatusCode($status);
    }

    public function show(Request $request, int $sessionId, int $versionId, RequestAiFeedbackService $service): AiFeedbackResource
    {
        return new AiFeedbackResource($service->findOwned($request->user()->id, $sessionId, $versionId));
    }
}
