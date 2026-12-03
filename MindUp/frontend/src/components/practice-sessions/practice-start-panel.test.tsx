import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PracticeStartPanel } from "./practice-start-panel";

const mocks = vi.hoisted(() => ({
  getAvailable: vi.fn(),
  random: vi.fn(),
  start: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
}));

vi.mock("@/lib/practice-contents/practice-content-api", () => ({
  practiceContentApi: { getAvailable: mocks.getAvailable, random: mocks.random },
}));

vi.mock("@/lib/practice-sessions/practice-session-api", () => ({
  practiceSessionApi: { start: mocks.start },
}));

const content = {
  id: 5,
  title: "Sinh viên có nên đi làm thêm?",
  description: "Trình bày quan điểm của bạn.",
  guidance: "Cân nhắc thời gian và trải nghiệm.",
  scope: "shared" as const,
  status: "available" as const,
  creator: { id: 1, full_name: "MindUp" },
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
};

describe("PracticeStartPanel", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mocks.getAvailable.mockResolvedValue({ data: content });
  });

  it("restores an active preparation timer after reload", async () => {
    window.localStorage.setItem("mindup:preparation:5", String(Date.now() + 300_000));
    render(<PracticeStartPanel initialContentId={5} />);
    await screen.findByRole("heading", { name: content.title });

    expect(screen.getByText("Thời gian còn lại")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bắt đầu luyện tập" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "5 phút" })).toBeDisabled();
  });

  it("does not create a session when the duration changes", async () => {
    render(<PracticeStartPanel initialContentId={5} />);
    await screen.findByRole("heading", { name: content.title });

    fireEvent.click(screen.getByRole("radio", { name: /10 phút/i }));

    expect(mocks.start).not.toHaveBeenCalled();
  });

  it("updates the preview without creating a session when choosing randomly", async () => {
    mocks.random.mockResolvedValue({ data: { ...content, id: 7, title: "Một góc nhìn khác" } });
    render(<PracticeStartPanel initialContentId={5} />);
    await screen.findByRole("heading", { name: content.title });

    fireEvent.click(screen.getByRole("button", { name: "Chọn ngẫu nhiên nội dung khác" }));

    expect(await screen.findByRole("heading", { name: "Một góc nhìn khác" })).toBeInTheDocument();
    expect(mocks.start).not.toHaveBeenCalled();
  });

  it("creates one session with the selected duration and routes by the returned id", async () => {
    mocks.start.mockResolvedValue({ data: { id: 42 } });
    render(<PracticeStartPanel initialContentId={5} />);
    await screen.findByRole("heading", { name: content.title });

    fireEvent.click(screen.getByRole("radio", { name: /15 phút/i }));
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu luyện tập" }));

    await waitFor(() => expect(mocks.start).toHaveBeenCalledWith({
      practice_content_id: 5,
      target_duration_seconds: 900,
    }));
    expect(mocks.start).toHaveBeenCalledTimes(1);
    expect(mocks.push).toHaveBeenCalledWith("/phien-luyen-tap/42");
  });
});
