import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { AiQuestionsPanel } from "./ai-questions-panel";

const mocks = vi.hoisted(() => ({ list: vi.fn(), get: vi.fn(), request: vi.fn() }));
vi.mock("@/lib/practice-sessions/argument-version-api", () => ({ argumentVersionApi: { list: mocks.list } }));
vi.mock("@/lib/practice-sessions/ai-feedback-api", () => ({ aiFeedbackApi: { get: mocks.get, request: mocks.request } }));

const version = { id: 19, version_number: 4, body_snapshot: "Sinh viên nên cân đối thời gian.", audio_recording_id: null, creator: { id: 2, full_name: "Quang" }, created_at: "2026-12-01T00:00:00Z" };

describe("AiQuestionsPanel", () => {
  afterEach(cleanup);
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.list.mockResolvedValue({ data: [version], meta: { current_page: 1, last_page: 1 } });
    mocks.get.mockRejectedValue(new ApiError(404, "Chưa có kết quả"));
  });

  it("requests and renders the three persisted questions for a saved version", async () => {
    const questions = ["Bạn đang dựa vào giả định nào?", "Góc nhìn đối lập sẽ nói gì?", "Dẫn chứng nào có thể kiểm tra điều này?"];
    mocks.request.mockResolvedValue({ data: { id: 3, argument_version_id: 19, status: "completed", input_source: "body_snapshot", input_text: version.body_snapshot, questions, error: null, requested_at: "2026-12-01T00:00:00Z", started_at: "2026-12-01T00:00:01Z", finished_at: "2026-12-01T00:00:02Z" } });
    render(<AiQuestionsPanel sessionId={12} />);
    const button = await screen.findByRole("button", { name: "Gợi mở cho bản này" });

    fireEvent.click(button);

    await waitFor(() => expect(mocks.request).toHaveBeenCalledWith(12, 19));
    for (const question of questions) expect(await screen.findByText(question)).toBeInTheDocument();
  });

  it("lets the workspace continue writing from a selected question", async () => {
    const onChooseQuestion = vi.fn();
    const question = "Bạn đang dựa vào giả định nào?";
    mocks.get.mockResolvedValue({ data: { id: 3, argument_version_id: 19, status: "completed", input_source: "body_snapshot", input_text: version.body_snapshot, questions: [question], error: null, requested_at: "2026-12-01T00:00:00Z", started_at: "2026-12-01T00:00:01Z", finished_at: "2026-12-01T00:00:02Z" } });

    render(<AiQuestionsPanel sessionId={12} onChooseQuestion={onChooseQuestion} />);
    fireEvent.click(await screen.findByRole("button", { name: "Lập luận theo hướng này" }));

    expect(onChooseQuestion).toHaveBeenCalledWith(question);
  });
});
