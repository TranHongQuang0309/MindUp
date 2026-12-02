import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReferenceSourcesPanel } from "./reference-sources-panel";

const mocks = vi.hoisted(() => ({ list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn(), pushToast: vi.fn() }));
vi.mock("@/lib/practice-sessions/reference-source-api", () => ({ referenceSourceApi: mocks }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));

describe("ReferenceSourcesPanel", () => {
  afterEach(cleanup);
  beforeEach(() => { vi.clearAllMocks(); mocks.list.mockResolvedValue({ data: [] }); });

  it("creates a reference source without inventing missing fields", async () => {
    const source = { id: 3, source_name: "Báo cáo giáo dục", url: "https://example.test/report", citation: null, created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z" };
    mocks.create.mockResolvedValue({ data: source, meta: { session_revision: 9 } });
    const onRevisionChange = vi.fn();
    render(<ReferenceSourcesPanel sessionId={12} revision={8} onRevisionChange={onRevisionChange} onConflict={vi.fn()} />);
    await screen.findByRole("heading", { name: "Chưa có tài liệu tham khảo" });

    fireEvent.change(screen.getByLabelText("Tên nguồn"), { target: { value: source.source_name } });
    fireEvent.change(screen.getByLabelText("Đường dẫn"), { target: { value: source.url } });
    fireEvent.click(screen.getByRole("button", { name: "Thêm tài liệu" }));

    await waitFor(() => expect(mocks.create).toHaveBeenCalledWith(12, 8, { source_name: source.source_name, url: source.url, citation: null }));
    expect(onRevisionChange).toHaveBeenCalledWith(9);
  });
});
