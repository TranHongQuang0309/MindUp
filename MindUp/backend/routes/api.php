<?php

use App\Http\Controllers\Api\V1\Admin\ArgumentStructureController as AdminArgumentStructureController;
use App\Http\Controllers\Api\V1\Admin\PracticeContentController as AdminPracticeContentController;
use App\Http\Controllers\Api\V1\Admin\TopicController as AdminTopicController;
use App\Http\Controllers\Api\V1\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\V1\AiFeedbackController;
use App\Http\Controllers\Api\V1\ArgumentStructureController;
use App\Http\Controllers\Api\V1\ArgumentVersionController;
use App\Http\Controllers\Api\V1\AudioRecordingController;
use App\Http\Controllers\Api\V1\AudioTranscriptionController;
use App\Http\Controllers\Api\V1\Auth\ForgotPasswordController;
use App\Http\Controllers\Api\V1\Auth\LoginController;
use App\Http\Controllers\Api\V1\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Auth\MeController;
use App\Http\Controllers\Api\V1\Auth\RegisterController;
use App\Http\Controllers\Api\V1\Auth\ResetPasswordController;
use App\Http\Controllers\Api\V1\Auth\SendEmailVerificationController;
use App\Http\Controllers\Api\V1\Auth\UserProfileController;
use App\Http\Controllers\Api\V1\Auth\VerifyEmailController;
use App\Http\Controllers\Api\V1\NoteController;
use App\Http\Controllers\Api\V1\PersonalPracticeContentController;
use App\Http\Controllers\Api\V1\PracticeContentController;
use App\Http\Controllers\Api\V1\PracticeSessionController;
use App\Http\Controllers\Api\V1\ReferenceSourceController;
use App\Http\Controllers\Api\V1\TopicController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/auth')->group(function (): void {
    Route::post('/register', RegisterController::class)
        ->middleware('throttle:6,1')
        ->name('auth.register');

    Route::post('/login', LoginController::class)
        ->middleware('throttle:6,1')
        ->name('auth.login');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/me', MeController::class)
            ->middleware('account.active')
            ->name('auth.me');

        Route::patch('/me', [UserProfileController::class, 'update'])
            ->middleware('account.active')
            ->name('auth.profile.update');

        Route::put(
            '/password',
            [UserProfileController::class, 'changePassword']
        )
            ->middleware('account.active')
            ->name('auth.password.update');

        Route::post('/logout', LogoutController::class)
            ->name('auth.logout');

        Route::post(
            '/email/verification-notification',
            SendEmailVerificationController::class
        )
            ->middleware(['account.active', 'throttle:6,1'])
            ->name('verification.send');

        Route::get(
            '/email/verify/{id}/{hash}',
            VerifyEmailController::class
        )
            ->middleware([
                'account.active',
                'signed',
                'throttle:6,1',
            ])
            ->name('verification.verify');

    });

    Route::post('/forgot-password', ForgotPasswordController::class)
        ->middleware('throttle:3,1')
        ->name('auth.forgot-password');

    Route::post('/reset-password', ResetPasswordController::class)
        ->middleware('throttle:6,1')
        ->name('auth.reset-password');

});

Route::prefix('v1')
    ->middleware([
        'auth:sanctum',
        'account.active',
        'verified',
    ])
    ->group(function (): void {
        Route::get('/topics', [TopicController::class, 'index'])
            ->name('topics.index');

        Route::get(
            '/argument-structures',
            [ArgumentStructureController::class, 'index']
        )->name('argument-structures.index');

        Route::get(
            '/practice-contents',
            [PracticeContentController::class, 'index']
        )->name('practice-contents.index');

        Route::get(
            '/practice-contents/random',
            [PracticeContentController::class, 'random']
        )->name('practice-contents.random');

        Route::get(
            '/practice-contents/{id}',
            [PracticeContentController::class, 'show']
        )
            ->whereNumber('id')
            ->name('practice-contents.show');

        Route::get(
            '/my/practice-contents',
            [PersonalPracticeContentController::class, 'index']
        )->name('my.practice-contents.index');

        Route::post(
            '/my/practice-contents',
            [PersonalPracticeContentController::class, 'store']
        )->name('my.practice-contents.store');

        Route::get(
            '/my/practice-contents/{id}',
            [PersonalPracticeContentController::class, 'show']
        )
            ->whereNumber('id')
            ->name('my.practice-contents.show');

        Route::patch(
            '/my/practice-contents/{id}',
            [PersonalPracticeContentController::class, 'update']
        )
            ->whereNumber('id')
            ->name('my.practice-contents.update');

        Route::patch(
            '/my/practice-contents/{id}/status',
            [PersonalPracticeContentController::class, 'updateStatus']
        )
            ->whereNumber('id')
            ->name('my.practice-contents.update-status');

        Route::post(
            '/practice-sessions',
            [PracticeSessionController::class, 'store']
        )->name('practice-sessions.store');

        Route::get(
            '/practice-sessions/{id}',
            [PracticeSessionController::class, 'show']
        )
            ->whereNumber('id')
            ->name('practice-sessions.show');

        Route::patch(
            '/practice-sessions/{id}',
            [PracticeSessionController::class, 'update']
        )
            ->whereNumber('id')
            ->name('practice-sessions.update');

        Route::get(
            '/practice-sessions/{sessionId}/versions',
            [ArgumentVersionController::class, 'index']
        )
            ->whereNumber('sessionId')
            ->name('practice-sessions.versions.index');

        Route::get(
            '/practice-sessions/{sessionId}/versions/{versionId}',
            [ArgumentVersionController::class, 'show']
        )
            ->whereNumber(['sessionId', 'versionId'])
            ->name('practice-sessions.versions.show');

        Route::post(
            '/practice-sessions/{sessionId}/versions/{versionId}/ai-feedback',
            [AiFeedbackController::class, 'store']
        )->whereNumber(['sessionId', 'versionId'])
            ->name('practice-sessions.versions.ai-feedback.store');

        Route::get(
            '/practice-sessions/{sessionId}/versions/{versionId}/ai-feedback',
            [AiFeedbackController::class, 'show']
        )->whereNumber(['sessionId', 'versionId'])
            ->name('practice-sessions.versions.ai-feedback.show');

        Route::post(
            '/practice-sessions/{id}/complete',
            [PracticeSessionController::class, 'complete']
        )
            ->whereNumber('id')
            ->name('practice-sessions.complete');

        Route::get(
            '/practice-sessions',
            [PracticeSessionController::class, 'index']
        )->name('practice-sessions.index');

        Route::delete(
            '/practice-sessions/{id}',
            [PracticeSessionController::class, 'destroy']
        )
            ->whereNumber('id')
            ->name('practice-sessions.destroy');

        Route::get(
            '/practice-sessions/{sessionId}/notes',
            [NoteController::class, 'index']
        )
            ->whereNumber('sessionId')
            ->name('practice-sessions.notes.index');

        Route::post(
            '/practice-sessions/{sessionId}/notes',
            [NoteController::class, 'store']
        )
            ->whereNumber('sessionId')
            ->name('practice-sessions.notes.store');

        Route::patch(
            '/practice-sessions/{sessionId}/notes/{noteId}',
            [NoteController::class, 'update']
        )
            ->whereNumber(['sessionId', 'noteId'])
            ->name('practice-sessions.notes.update');

        Route::delete(
            '/practice-sessions/{sessionId}/notes/{noteId}',
            [NoteController::class, 'destroy']
        )
            ->whereNumber(['sessionId', 'noteId'])
            ->name('practice-sessions.notes.destroy');

        Route::get(
            '/practice-sessions/{sessionId}/reference-sources',
            [ReferenceSourceController::class, 'index']
        )
            ->whereNumber('sessionId')
            ->name('practice-sessions.reference-sources.index');

        Route::post(
            '/practice-sessions/{sessionId}/reference-sources',
            [ReferenceSourceController::class, 'store']
        )
            ->whereNumber('sessionId')
            ->name('practice-sessions.reference-sources.store');

        Route::patch(
            '/practice-sessions/{sessionId}/reference-sources/{sourceId}',
            [ReferenceSourceController::class, 'update']
        )
            ->whereNumber(['sessionId', 'sourceId'])
            ->name('practice-sessions.reference-sources.update');

        Route::delete(
            '/practice-sessions/{sessionId}/reference-sources/{sourceId}',
            [ReferenceSourceController::class, 'destroy']
        )
            ->whereNumber(['sessionId', 'sourceId'])
            ->name('practice-sessions.reference-sources.destroy');

        Route::post(
            '/practice-sessions/{sessionId}/audio-recordings',
            [AudioRecordingController::class, 'store']
        )
            ->whereNumber('sessionId')
            ->middleware('throttle:10,1')
            ->name('practice-sessions.audio-recordings.store');

        Route::get(
            '/practice-sessions/{sessionId}/audio-recordings',
            [AudioRecordingController::class, 'index']
        )
            ->whereNumber('sessionId')
            ->name('practice-sessions.audio-recordings.index');

        Route::get(
            '/practice-sessions/{sessionId}/audio-recordings/{recordingId}/file',
            [AudioRecordingController::class, 'file']
        )
            ->whereNumber(['sessionId', 'recordingId'])
            ->name('practice-sessions.audio-recordings.file');

        Route::post(
            '/practice-sessions/{sessionId}/audio-recordings/{recordingId}/transcription',
            [AudioTranscriptionController::class, 'store']
        )
            ->whereNumber(['sessionId', 'recordingId'])
            ->name('practice-sessions.audio-recordings.transcription.store');

        Route::get(
            '/practice-sessions/{sessionId}/audio-recordings/{recordingId}/transcription',
            [AudioTranscriptionController::class, 'show']
        )
            ->whereNumber(['sessionId', 'recordingId'])
            ->name('practice-sessions.audio-recordings.transcription.show');
    });

Route::prefix('v1/admin')
    ->middleware([
        'auth:sanctum',
        'account.active',
        'verified',
        'admin',
    ])
    ->group(function (): void {
        Route::get('/users', [AdminUserController::class, 'index'])
            ->name('admin.users.index');

        Route::get('/users/{userId}', [AdminUserController::class, 'show'])
            ->whereNumber('userId')
            ->name('admin.users.show');

        Route::patch(
            '/users/{userId}/status',
            [AdminUserController::class, 'updateStatus']
        )
            ->whereNumber('userId')
            ->name('admin.users.update-status');

        Route::get(
            '/practice-contents',
            [AdminPracticeContentController::class, 'index']
        )->name('admin.practice-contents.index');

        Route::get(
            '/practice-contents/{contentId}',
            [AdminPracticeContentController::class, 'show']
        )
            ->whereNumber('contentId')
            ->name('admin.practice-contents.show');

        Route::post(
            '/practice-contents',
            [AdminPracticeContentController::class, 'store']
        )->name('admin.practice-contents.store');

        Route::patch(
            '/practice-contents/{contentId}',
            [AdminPracticeContentController::class, 'update']
        )
            ->whereNumber('contentId')
            ->name('admin.practice-contents.update');

        Route::patch(
            '/practice-contents/{contentId}/status',
            [AdminPracticeContentController::class, 'updateStatus']
        )
            ->whereNumber('contentId')
            ->name('admin.practice-contents.update-status');

        Route::get('/topics', [AdminTopicController::class, 'index'])
            ->name('admin.topics.index');

        Route::post('/topics', [AdminTopicController::class, 'store'])
            ->name('admin.topics.store');

        Route::get('/topics/{topicId}', [AdminTopicController::class, 'show'])
            ->whereNumber('topicId')
            ->name('admin.topics.show');

        Route::patch('/topics/{topicId}', [AdminTopicController::class, 'update'])
            ->whereNumber('topicId')
            ->name('admin.topics.update');

        Route::patch(
            '/topics/{topicId}/status',
            [AdminTopicController::class, 'updateStatus']
        )
            ->whereNumber('topicId')
            ->name('admin.topics.update-status');

        Route::get(
            '/argument-structures',
            [AdminArgumentStructureController::class, 'index']
        )->name('admin.argument-structures.index');

        Route::post(
            '/argument-structures',
            [AdminArgumentStructureController::class, 'store']
        )->name('admin.argument-structures.store');

        Route::get(
            '/argument-structures/{structureId}',
            [AdminArgumentStructureController::class, 'show']
        )->whereNumber('structureId')->name('admin.argument-structures.show');

        Route::patch(
            '/argument-structures/{structureId}',
            [AdminArgumentStructureController::class, 'update']
        )->whereNumber('structureId')->name('admin.argument-structures.update');

        Route::patch(
            '/argument-structures/{structureId}/status',
            [AdminArgumentStructureController::class, 'updateStatus']
        )->whereNumber('structureId')->name('admin.argument-structures.update-status');
    });
