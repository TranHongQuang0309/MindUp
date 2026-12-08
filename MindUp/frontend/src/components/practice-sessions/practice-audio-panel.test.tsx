import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PracticeAudioPanel } from "./practice-audio-panel";

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  upload: vi.fn(),
  requestTranscription: vi.fn(),
  getTranscription: vi.fn(),
  save: vi.fn(),
  pushToast: vi.fn(),
}));

vi.mock("@/lib/practice-sessions/audio-recording-api", () => ({
  audioRecordingApi: {
    list: mocks.list,
    upload: mocks.upload,
    requestTranscription: mocks.requestTranscription,
    getTranscription: mocks.getTranscription,
    fileUrl: (_sessionId: number, recordingId: number) => `http://localhost/audio/${recordingId}`,
  },
}));

vi.mock("@/lib/practice-sessions/practice-session-api", () => ({ practiceSessionApi: { save: mocks.save } }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));

const session = {
  id: 12,
  practice_content_id: 5,
  content_title_snapshot: "Chủ đề",
  content_description_snapshot: "Mô tả",
  content_guidance_snapshot: null,
  status: "in_progress" as const,
  revision: 3,
  target_duration_seconds: 600,
  started_at: new Date().toISOString(),
  last_saved_at: null,
  completed_at: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  argument: { id: 9, body: "Bài đã lưu", current_recording_id: null, creator: { id: 2, full_name: "Quang" } },
};

const recording = {
  id: 21,
  argument_id: 9,
  mime_type: "audio/webm",
  size_bytes: 2048,
  duration_seconds: "12.5",
  transcription_status: "pending" as const,
  transcript: null,
  transcription_error: null,
  requested_at: null,
  started_at: null,
  finished_at: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

describe("PracticeAudioPanel", () => {
  afterEach(cleanup);
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.list.mockResolvedValue({ data: [] });
    URL.createObjectURL = vi.fn(() => "blob:preview");
    URL.revokeObjectURL = vi.fn();
  });

  it("uploads a selected audio file without selecting it automatically", async () => {
    mocks.upload.mockResolvedValue({ data: recording });
    const onSessionChange = vi.fn();
    render(<PracticeAudioPanel session={session} draftDirty={false} onSessionChange={onSessionChange} onConflict={vi.fn()} onInsertTranscript={vi.fn()} onVersionsChanged={vi.fn()} />);

    const file = new File(["audio"], "voice.webm", { type: "audio/webm" });
    fireEvent.change(screen.getByLabelText("Chọn tệp"), { target: { files: [file] } });
    fireEvent.click(await screen.findByRole("button", { name: "Tải bản ghi lên" }));

    await screen.findByText("Bản ghi 21");
    expect(mocks.upload).toHaveBeenCalledWith(12, file);
    expect(mocks.save).not.toHaveBeenCalled();
    expect(onSessionChange).not.toHaveBeenCalled();
  });

  it("selects an uploaded recording through the revision-protected session API", async () => {
    mocks.upload.mockResolvedValue({ data: recording });
    mocks.save.mockResolvedValue({ data: { ...session, revision: 4, argument: { ...session.argument, current_recording_id: 21 } } });
    const onSessionChange = vi.fn();
    render(<PracticeAudioPanel session={session} draftDirty={false} onSessionChange={onSessionChange} onConflict={vi.fn()} onInsertTranscript={vi.fn()} onVersionsChanged={vi.fn()} />);
    const file = new File(["audio"], "voice.webm", { type: "audio/webm" });
    fireEvent.change(screen.getByLabelText("Chọn tệp"), { target: { files: [file] } });
    fireEvent.click(await screen.findByRole("button", { name: "Tải bản ghi lên" }));
    await screen.findByText("Bản ghi 21");

    fireEvent.click(screen.getByRole("button", { name: "Dùng và lưu thành phiên bản mới" }));

    await waitFor(() => expect(mocks.save).toHaveBeenCalledWith(12, { revision: 3, current_recording_id: 21 }));
    expect(onSessionChange).toHaveBeenCalled();
  });

  it("restores current and historical recordings after reloading the panel", async () => {
    const historical = { ...recording, id: 16, referenced_by_versions: [{ id: 41, version_number: 2 }] };
    const current = { ...recording, id: 17, referenced_by_versions: [{ id: 42, version_number: 4 }] };
    mocks.list.mockResolvedValue({ data: [current, historical] });

    render(<PracticeAudioPanel session={{ ...session, argument: { ...session.argument, current_recording_id: 17 } }} draftDirty={false} onSessionChange={vi.fn()} onConflict={vi.fn()} onInsertTranscript={vi.fn()} onVersionsChanged={vi.fn()} />);

    expect(await screen.findByText("Bản ghi 16")).toBeInTheDocument();
    expect(screen.getByText("Bản ghi 17")).toBeInTheDocument();
    expect(screen.getByText("Đã lưu trong Bản 2")).toBeInTheDocument();
    expect(screen.getByText("Đang dùng trong bài hiện tại")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bỏ bản ghi khỏi bài hiện tại" })).toBeInTheDocument();
  });
});
