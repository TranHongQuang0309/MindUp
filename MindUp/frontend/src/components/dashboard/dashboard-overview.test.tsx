import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardOverview } from "./dashboard-overview";

const mocks = vi.hoisted(() => ({ listSessions: vi.fn(), getSession: vi.fn(), startSession: vi.fn(), listContents: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/components/auth/auth-provider", () => ({ useAuth: () => ({ user: { full_name: "Quang" } }) }));
vi.mock("@/lib/practice-sessions/practice-session-api", () => ({ practiceSessionApi: { list: mocks.listSessions, get: mocks.getSession, start: mocks.startSession } }));
vi.mock("@/lib/practice-contents/practice-content-api", () => ({ practiceContentApi: { listAvailable: mocks.listContents } }));

const summary = { id: 8, practice_content_id: 5, content_title_snapshot: "Sinh viên và việc làm thêm", status: "in_progress", revision: 2, target_duration_seconds: 600, started_at: "2026-12-01T00:00:00Z", last_saved_at: "2026-12-01T01:00:00Z", completed_at: null, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T01:00:00Z" };
const meta = { current_page: 1, from: 1, last_page: 1, per_page: 1, to: 1, total: 1 };

describe("DashboardOverview", () => {
  afterEach(cleanup);
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listSessions.mockImplementation((_page: number, status?: string) => Promise.resolve({ data: status === "completed" ? [] : [summary], meta: status === "completed" ? { ...meta, total: 4 } : meta }));
    mocks.getSession.mockResolvedValue({ data: { ...summary, content_description_snapshot: "Mô tả", content_guidance_snapshot: null, argument: { id: 3, body: "Bản nháp đang viết", current_recording_id: null, creator: { id: 2, full_name: "Quang" } } } });
    mocks.listContents.mockResolvedValue({ data: [{ id: 5, title: "Một chủ đề mới", description: "Mô tả chủ đề", guidance: null, scope: "shared", status: "available", creator: { id: 1, full_name: "Admin" }, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z" }], meta });
    mocks.startSession.mockResolvedValue({ data: { id: 21 } });
  });

  it("renders real session data and starts a suggested topic", async () => {
    render(<DashboardOverview />);

    expect((await screen.findAllByText("Sinh viên và việc làm thêm")).length).toBeGreaterThan(0);
    expect(screen.getByText("4")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu với chủ đề này" }));

    await waitFor(() => expect(mocks.startSession).toHaveBeenCalledWith({ practice_content_id: 5, target_duration_seconds: null }));
    expect(mocks.push).toHaveBeenCalledWith("/phien-luyen-tap/21");
  });
});
