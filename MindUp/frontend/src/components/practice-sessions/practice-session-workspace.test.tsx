import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { PracticeSessionWorkspace } from "./practice-session-workspace";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  save: vi.fn(),
  complete: vi.fn(),
  pushToast: vi.fn(),
}));

vi.mock("@/lib/practice-sessions/practice-session-api", () => ({
  practiceSessionApi: { get: mocks.get, save: mocks.save, complete: mocks.complete },
}));

vi.mock("@/components/ui/toast", () => ({
  useToast: () => ({ pushToast: mocks.pushToast }),
}));

const makeSession = (overrides = {}) => ({
  id: 12,
  practice_content_id: 5,
  content_title_snapshot: "Sinh viên có nên đi làm thêm?",
  content_description_snapshot: "Hãy trình bày quan điểm của bạn.",
  content_guidance_snapshot: "Cân nhắc việc học và trải nghiệm.",
  argument_structure_snapshot: { name: "P.R.E.P", description: "Trình bày rõ quan điểm", steps: [{ position: 1, title: "Luận điểm", prompt: "Nêu điều bạn tin là đúng." }] },
  status: "in_progress" as const,
  revision: 3,
  target_duration_seconds: 600,
  started_at: new Date(Date.now() - 60_000).toISOString(),
  last_saved_at: null,
  completed_at: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  argument: { id: 9, body: "Ý ban đầu", current_recording_id: null, creator: { id: 2, full_name: "Quang" } },
  ...overrides,
});

describe("PracticeSessionWorkspace", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.get.mockResolvedValue({ data: makeSession() });
  });

  it("saves the current draft with the server revision using Ctrl+S", async () => {
    mocks.save.mockImplementation(async (_id, input) => ({
      data: makeSession({ revision: 4, argument: { ...makeSession().argument, body: input.body } }),
    }));
    render(<PracticeSessionWorkspace sessionId={12} />);
    const editor = await screen.findByLabelText("Nội dung bài lập luận");
    expect(screen.getByText("còn lại")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "P.R.E.P" })).toBeInTheDocument();
    expect(screen.getByText("Nêu điều bạn tin là đúng.")).toBeInTheDocument();

    fireEvent.change(editor, { target: { value: "Một lập luận mới" } });
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });

    await waitFor(() => expect(mocks.save).toHaveBeenCalledWith(12, {
      revision: 3,
      body: "Một lập luận mới",
    }));
    expect(await screen.findByText("Đã lưu")).toBeInTheDocument();
  });

  it("keeps the draft available when a revision conflict occurs", async () => {
    mocks.save.mockRejectedValue(new ApiError(409, "Phiên đã được cập nhật."));
    mocks.get
      .mockResolvedValueOnce({ data: makeSession() })
      .mockResolvedValueOnce({ data: makeSession({ revision: 4, argument: { ...makeSession().argument, body: "Bản trên máy chủ" } }) });
    render(<PracticeSessionWorkspace sessionId={12} />);
    const editor = await screen.findByLabelText("Nội dung bài lập luận");

    fireEvent.change(editor, { target: { value: "Bản tôi đang viết" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu bài" }));
    await screen.findByRole("dialog", { name: "Bài đã thay đổi ở một nơi khác" });
    fireEvent.click(screen.getByRole("button", { name: "Giữ bản đang soạn" }));

    expect(screen.getByLabelText("Nội dung bài lập luận")).toHaveValue("Bản tôi đang viết");
    expect(screen.getByText("Có thay đổi chưa lưu")).toBeInTheDocument();
  });

  it("allows a completed session to be edited and saved", async () => {
    mocks.get.mockResolvedValue({ data: makeSession({ status: "completed", completed_at: new Date().toISOString() }) });
    mocks.save.mockResolvedValue({ data: makeSession({ status: "completed", revision: 4, argument: { ...makeSession().argument, body: "Viết thêm" } }) });
    render(<PracticeSessionWorkspace sessionId={12} />);
    const editor = await screen.findByLabelText("Nội dung bài lập luận");

    fireEvent.change(editor, { target: { value: "Viết thêm" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu bài" }));

    await waitFor(() => expect(mocks.save).toHaveBeenCalled());
    expect(screen.queryByRole("button", { name: "Hoàn thành" })).not.toBeInTheDocument();
  });
});
