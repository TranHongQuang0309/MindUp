import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ArgumentVersionsPanel } from "./argument-versions-panel";

const mocks = vi.hoisted(() => ({ list: vi.fn() }));

vi.mock("@/lib/practice-sessions/argument-version-api", () => ({ argumentVersionApi: { list: mocks.list } }));
vi.mock("@/lib/practice-sessions/audio-recording-api", () => ({
  audioRecordingApi: { fileUrl: (_sessionId: number, recordingId: number) => `http://localhost/audio/${recordingId}` },
}));

const response = {
  data: [{
    id: 41,
    version_number: 4,
    body_snapshot: "Nội dung đã lưu",
    audio_recording_id: 17,
    creator: { id: 2, full_name: "Quang" },
    created_at: "2026-12-08T11:56:00Z",
  }],
  links: { first: "", last: "", prev: null, next: null },
  meta: { current_page: 1, from: 1, last_page: 1, per_page: 12, to: 1, total: 1 },
};

describe("ArgumentVersionsPanel", () => {
  afterEach(cleanup);
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.list.mockResolvedValue(response);
  });

  it("plays the historical recording attached to the selected version", async () => {
    render(<ArgumentVersionsPanel sessionId={12} currentRecordingId={18} />);

    expect(await screen.findByText("Bản ghi 17 của Bản 4")).toBeInTheDocument();
    expect(screen.getByText(/Đây là bản ghi lịch sử/)).toBeInTheDocument();
    expect(screen.getByLabelText("Phát bản ghi 17 của Bản 4")).toHaveAttribute("src", "http://localhost/audio/17");
  });

  it("identifies the recording when it is still current", async () => {
    render(<ArgumentVersionsPanel sessionId={12} currentRecordingId={17} />);

    expect(await screen.findByText("Bản ghi này cũng đang được dùng trong bài hiện tại.")).toBeInTheDocument();
  });
});
