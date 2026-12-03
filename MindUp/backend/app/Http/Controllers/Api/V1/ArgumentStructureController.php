<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ArgumentStructureResource;
use App\Models\ArgumentStructure;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ArgumentStructureController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ArgumentStructureResource::collection(
            ArgumentStructure::query()
                ->active()
                ->with('steps')
                ->orderBy('name')
                ->orderBy('id')
                ->get()
        );
    }
}
