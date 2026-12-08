<?php

namespace Tests\Feature\Audio;

use App\Models\PracticeContent;
use App\Models\User;
use App\Services\Audio\InspectAudioFileService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Mockery\MockInterface;
use Tests\TestCase;

class AudioRecordingApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_owner_can_upload_and_privately_retrieve_audio(): void
    {
        Storage::fake('local');
        $this->fakeAudioInspection();
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $response = $this->actingAs($user)
            ->postJson(
                "/api/v1/practice-sessions/$sessionId/audio-recordings",
                ['audio' => $this->audioFile()]
            )
            ->assertCreated()
            ->assertJsonPath('data.mime_type', 'audio/mpeg')
            ->assertJsonPath('data.transcription_status', 'pending')
            ->assertJsonMissingPath('data.storage_path');

        $recordingId = $response->json('data.id');
        $path = (string) DB::table('audio_recordings')
            ->where('id', $recordingId)
            ->value('storage_path');

        Storage::disk('local')->assertExists($path);
        $this->assertStringStartsWith(
            "practice-audio/$user->id/$sessionId/",
            $path
        );

        $fileResponse = $this->actingAs($user)
            ->get("/api/v1/practice-sessions/$sessionId/audio-recordings/$recordingId/file")
            ->assertOk()
            ->assertHeader('Content-Type', 'audio/mpeg')
            ->assertHeader('X-Content-Type-Options', 'nosniff');

        $cacheControl = (string) $fileResponse->headers->get('Cache-Control');
        $this->assertStringContainsString('private', $cacheControl);
        $this->assertStringContainsString('no-store', $cacheControl);
        $this->assertStringNotContainsString('public', $cacheControl);
    }

    public function test_audio_upload_validates_file_and_protected_fields(): void
    {
        Storage::fake('local');
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);

        $this->actingAs($user)
            ->postJson(
                "/api/v1/practice-sessions/$sessionId/audio-recordings",
                []
            )->assertUnprocessable()
            ->assertJsonValidationErrors('audio');

        $this->actingAs($user)
            ->postJson(
                "/api/v1/practice-sessions/$sessionId/audio-recordings",
                [
                    'audio' => UploadedFile::fake()->create(
                        'document.txt',
                        10,
                        'text/plain'
                    ),
                ]
            )->assertUnprocessable()
            ->assertJsonValidationErrors('audio');

        $this->actingAs($user)
            ->postJson(
                "/api/v1/practice-sessions/$sessionId/audio-recordings",
                [
                    'audio' => $this->audioFile(),
                    'argument_id' => 999,
                    'storage_path' => 'public/file.mp3',
                    'transcription_status' => 'completed',
                ]
            )->assertUnprocessable()
            ->assertJsonValidationErrors([
                'argument_id',
                'storage_path',
                'transcription_status',
            ]);

        $this->assertDatabaseCount('audio_recordings', 0);
    }

    public function test_audio_upload_and_file_access_are_owner_scoped(): void
    {
        Storage::fake('local');
        $this->fakeAudioInspection();
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $sessionId = $this->createPracticeSession($owner);

        $this->actingAs($otherUser)
            ->postJson(
                "/api/v1/practice-sessions/$sessionId/audio-recordings",
                ['audio' => $this->audioFile()]
            )->assertNotFound();

        $recordingId = $this->uploadAudio($owner, $sessionId);

        $this->actingAs($otherUser)
            ->getJson(
                "/api/v1/practice-sessions/$sessionId/audio-recordings/$recordingId/file"
            )->assertNotFound();
    }

    public function test_owner_can_list_all_recordings_with_historical_version_references(): void
    {
        Storage::fake('local');
        $this->fakeAudioInspection(2);
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $sessionId = $this->createPracticeSession($owner);
        $firstRecordingId = $this->uploadAudio($owner, $sessionId);
        $secondRecordingId = $this->uploadAudio($owner, $sessionId);

        $this->actingAs($owner)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Argument with historical recordings',
                'current_recording_id' => $firstRecordingId,
            ])->assertOk();

        $this->actingAs($owner)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 1,
                'current_recording_id' => $secondRecordingId,
            ])->assertOk();

        $response = $this->actingAs($owner)
            ->getJson("/api/v1/practice-sessions/$sessionId/audio-recordings")
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonMissingPath('data.0.storage_path');

        $recordings = collect($response->json('data'))->keyBy('id');

        $this->assertSame(
            [1],
            collect($recordings[$firstRecordingId]['referenced_by_versions'])
                ->pluck('version_number')
                ->all()
        );
        $this->assertSame(
            [2],
            collect($recordings[$secondRecordingId]['referenced_by_versions'])
                ->pluck('version_number')
                ->all()
        );

        $this->actingAs($otherUser)
            ->getJson("/api/v1/practice-sessions/$sessionId/audio-recordings")
            ->assertNotFound();
    }

    public function test_selecting_and_deselecting_audio_preserves_historical_versions(): void
    {
        Storage::fake('local');
        $this->fakeAudioInspection(2);
        $user = User::factory()->create();
        $sessionId = $this->createPracticeSession($user);
        $firstRecordingId = $this->uploadAudio($user, $sessionId);
        $secondRecordingId = $this->uploadAudio($user, $sessionId);

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 0,
                'body' => 'Argument with audio',
                'current_recording_id' => $firstRecordingId,
            ])->assertOk()
            ->assertJsonPath(
                'data.argument.current_recording_id',
                $firstRecordingId
            );

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 1,
                'current_recording_id' => $secondRecordingId,
            ])->assertOk();

        $this->actingAs($user)
            ->patchJson("/api/v1/practice-sessions/$sessionId", [
                'revision' => 2,
                'current_recording_id' => null,
            ])->assertOk()
            ->assertJsonPath('data.argument.current_recording_id', null);

        $this->assertDatabaseHas('argument_versions', [
            'version_number' => 1,
            'audio_recording_id' => $firstRecordingId,
        ]);
        $this->assertDatabaseHas('argument_versions', [
            'version_number' => 2,
            'audio_recording_id' => $secondRecordingId,
        ]);
        $this->assertDatabaseHas('argument_versions', [
            'version_number' => 3,
            'audio_recording_id' => null,
            'body_snapshot' => 'Argument with audio',
        ]);
        $this->assertDatabaseHas('audio_recordings', [
            'id' => $firstRecordingId,
        ]);
        $this->assertDatabaseHas('audio_recordings', [
            'id' => $secondRecordingId,
        ]);
    }

    private function uploadAudio(User $user, int $sessionId): int
    {
        return (int) $this->actingAs($user)
            ->postJson(
                "/api/v1/practice-sessions/$sessionId/audio-recordings",
                ['audio' => $this->audioFile()]
            )
            ->assertCreated()
            ->json('data.id');
    }

    private function fakeAudioInspection(int $times = 1): void
    {
        $this->mock(
            InspectAudioFileService::class,
            function (MockInterface $mock) use ($times): void {
                $mock->shouldReceive('inspect')
                    ->times($times)
                    ->andReturn([
                        'extension' => 'mp3',
                        'mime_type' => 'audio/mpeg',
                        'duration_seconds' => 12.5,
                    ]);
            }
        );
    }

    private function audioFile(): UploadedFile
    {
        $file = UploadedFile::fake()->create(
            'recording.mp3',
            100,
            'audio/mpeg'
        );

        file_put_contents($file->getPathname(), str_repeat('a', 1024));

        return $file;
    }

    private function createPracticeSession(User $user): int
    {
        $content = new PracticeContent;
        $content->creator()->associate($user);
        $content->title = 'Audio topic';
        $content->description = 'Audio description';
        $content->guidance = null;
        $content->scope = 'private';
        $content->status = 'available';
        $content->save();

        return (int) $this->actingAs($user)
            ->postJson('/api/v1/practice-sessions', [
                'practice_content_id' => $content->id,
            ])
            ->assertCreated()
            ->json('data.id');
    }
}
