import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { PracticeHistoryDetail } from "./practice-history-detail";

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  remove: vi.fn(),
  push: vi.fn(),
  refresh: vi.fn(),
  pushToast: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));

vi.mock("@/components/ui/toast", () => ({
  useToast: () => ({ pushToast: mocks.pushToast }),
}));

vi.mock("@/components/practice-sessions/argument-versions-panel", () => ({
  ArgumentVersionsPanel: ({ sessionId }: { sessionId: number }) => <div>Phiên bản của phiên {sessionId}</div>,
}));

vi.mock("@/lib/practice-sessions/practice-session-api", () => ({
  practiceSessionApi: { get: mocks.get, remove: mocks.remove },
}));

const session = {
  id: 8,
  practice_content_id: 5,
  content_title_snapshot: "Sinh viên có nên đi làm thêm?",
  content_description_snapshot: "Trình bày quan điểm của bạn.",
  content_guidance_snapshot: "Cân nhắc việc học và trải nghiệm.",
  argument_structure_snapshot: { name: "P.R.E.P", description: null, steps: [{ position: 1, title: "Luận điểm", prompt: "Nêu quan điểm chính." }] },
  status: "completed" as const,
  revision: 9,
  target_duration_seconds: 600,
  started_at: "2026-11-25T08:39:21.000000Z",
  last_saved_at: "2026-11-25T16:25:32.000000Z",
  completed_at: "2026-11-25T11:29:52.000000Z",
  created_at: "2026-11-25T08:39:21.000000Z",
  updated_at: "2026-11-25T16:25:32.000000Z",
  argument: { id: 15, body: "Bài lập luận đã lưu", current_recording_id: 11, creator: { id: 2, full_name: "Quang" } },
  notes: [{ id: 1, body: "Đối chiếu thêm số liệu", created_at: "2026-11-25T08:39:21.000000Z", updated_at: "2026-11-25T08:39:21.000000Z" }],
  reference_sources: [{ id: 2, source_name: "Báo cáo", url: "https://example.com", citation: "Mục 2", created_at: "2026-11-25T08:39:21.000000Z", updated_at: "2026-11-25T08:39:21.000000Z" }],
};

describe("PracticeHistoryDetail", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.get.mockResolvedValue({ data: session });
    mocks.remove.mockResolvedValue(undefined);
  });

  it("shows saved session data and lets a completed session continue editing", async () => {
    render(<PracticeHistoryDetail sessionId={8} />);

    expect(await screen.findByRole("heading", { name: session.content_title_snapshot })).toBeInTheDocument();
    expect(screen.getByText("Bài lập luận đã lưu")).toBeInTheDocument();
    expect(screen.getByText("Đối chiếu thêm số liệu")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "P.R.E.P" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tiếp tục chỉnh sửa" })).toHaveAttribute("href", "/phien-luyen-tap/8");
    expect(screen.getByText("Phiên bản của phiên 8")).toBeInTheDocument();
  });

  it("deletes with the current revision after confirmation", async () => {
    render(<PracticeHistoryDetail sessionId={8} />);
    await screen.findByRole("heading", { name: session.content_title_snapshot });

    fireEvent.click(screen.getByRole("button", { name: "Xóa phiên" }));
    fireEvent.click(within(screen.getByRole("dialog", { name: "Xóa phiên luyện tập?" })).getByRole("button", { name: "Xóa phiên" }));

    await waitFor(() => expect(mocks.remove).toHaveBeenCalledWith(8, 9));
    expect(mocks.push).toHaveBeenCalledWith("/lich-su");
    expect(mocks.pushToast).toHaveBeenCalledWith("Đã xóa phiên luyện tập.");
  });

  it("reloads the current revision when deletion conflicts", async () => {
    mocks.remove.mockRejectedValue(new ApiError(409, "Phiên đã thay đổi."));
    render(<PracticeHistoryDetail sessionId={8} />);
    await screen.findByRole("heading", { name: session.content_title_snapshot });

    fireEvent.click(screen.getByRole("button", { name: "Xóa phiên" }));
    fireEvent.click(within(screen.getByRole("dialog", { name: "Xóa phiên luyện tập?" })).getByRole("button", { name: "Xóa phiên" }));

    expect(await screen.findByText(/Dữ liệu mới nhất đã được tải lại/)).toBeInTheDocument();
    expect(mocks.get).toHaveBeenCalledTimes(2);
    expect(mocks.push).not.toHaveBeenCalled();
  });
});
