<?php

use App\Http\Controllers\ApiDocumentationController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware('api.documentation')->group(function (): void {
    Route::get('/api/documentation', [
        ApiDocumentationController::class,
        'show',
    ])->name('api.documentation.show');

    Route::get('/api/documentation/openapi.yaml', [
        ApiDocumentationController::class,
        'spec',
    ])->name('api.documentation.spec');
});
