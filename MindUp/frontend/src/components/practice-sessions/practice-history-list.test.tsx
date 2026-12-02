import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { PracticeHistoryList } from "./practice-history-list";

const mocks = vi.hoisted(() => ({ list: vi.fn() }));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("status=completed&page=2"),
}));

vi.mock("@/lib/practice-sessions/practice-session-api", () => ({
  practiceSessionApi: { list: mocks.list },
}));

const response = {
  data: [{
    id: 8,
    practice_content_id: 5,
    content_title_snapshot: "Sinh viên có nên đi làm thêm?",
    status: "completed" as const,
    revision: 9,
    target_duration_seconds: 600,
    started_at: "2026-11-25T08:39:21.000000Z",
    last_saved_at: "2026-11-25T16:25:32.000000Z",
    completed_at: "2026-11-25T11:29:52.000000Z",
    created_at: "2026-11-25T08:39:21.000000Z",
    updated_at: "2026-11-25T16:25:32.000000Z",
  }],
  links: { first: "", last: "", prev: null, next: null },
  meta: { current_page: 2, from: 2, last_page: 3, per_page: 12, to: 2, total: 25 },
};

describe("PracticeHistoryList", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.list.mockResolvedValue(response);
  });

  it("loads the selected status and page from the API", async () => {
    render(<PracticeHistoryList />);

    expect(await screen.findByRole("heading", { name: "Sinh viên có nên đi làm thêm?" })).toBeInTheDocument();
    expect(mocks.list).toHaveBeenCalledWith(2, "completed");
    expect(screen.getByRole("link", { name: /Xem phiên/ })).toHaveAttribute("href", "/lich-su/8");
    expect(screen.getByText("25 phiên luyện tập")).toBeInTheDocument();
  });

  it("shows a safe error when history cannot be loaded", async () => {
    mocks.list.mockRejectedValue(new ApiError(0, "Không thể kết nối máy chủ."));
    render(<PracticeHistoryList />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Không thể kết nối máy chủ.");
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument();
  });
});
