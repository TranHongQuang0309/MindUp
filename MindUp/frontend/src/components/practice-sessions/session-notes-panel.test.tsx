import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SessionNotesPanel } from "./session-notes-panel";

const mocks = vi.hoisted(() => ({ list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(), pushToast: vi.fn() }));
vi.mock("@/lib/practice-sessions/session-note-api", () => ({ sessionNoteApi: mocks }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));

describe("SessionNotesPanel", () => {
  afterEach(cleanup);
  beforeEach(() => { vi.clearAllMocks(); mocks.list.mockResolvedValue({ data: [] }); });

  it("creates a note with the current revision and publishes the new revision", async () => {
    const note = { id: 4, body: "Tìm thêm dẫn chứng", created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z" };
    mocks.create.mockResolvedValue({ data: note, meta: { session_revision: 8 } });
    const onRevisionChange = vi.fn();
    render(<SessionNotesPanel sessionId={12} revision={7} onRevisionChange={onRevisionChange} onConflict={vi.fn()} />);
    await screen.findByRole("heading", { name: "Chưa có ghi chú" });

    fireEvent.change(screen.getByLabelText("Ghi chú mới"), { target: { value: note.body } });
    fireEvent.click(screen.getByRole("button", { name: "Thêm ghi chú" }));

    await waitFor(() => expect(mocks.create).toHaveBeenCalledWith(12, 7, note.body));
    expect(onRevisionChange).toHaveBeenCalledWith(8);
    expect(await screen.findByText(note.body)).toBeInTheDocument();
  });
});
