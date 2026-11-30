<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ApiDocumentationController extends Controller
{
    public function show(): View
    {
        return view('api-documentation', [
            'apiOrigin' => url('/'),
            'specUrl' => route('api.documentation.spec'),
        ]);
    }

    public function spec(): BinaryFileResponse
    {
        $path = config('api_documentation.spec_path');

        abort_unless(is_string($path) && is_file($path), 404);

        $response = response()->file($path, [
            'Content-Type' => 'application/yaml; charset=UTF-8',
            'Cache-Control' => 'no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);

        $response->setPrivate();
        $response->headers->addCacheControlDirective('no-store');

        return $response;
    }
}
