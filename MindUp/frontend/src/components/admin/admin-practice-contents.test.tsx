import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPracticeContents } from "./admin-practice-contents";

const mocks = vi.hoisted(() => ({ listContents: vi.fn(), createContent: vi.fn(), updateContent: vi.fn(), updateContentStatus: vi.fn(), push: vi.fn(), pushToast: vi.fn(), params: "" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }), useSearchParams: () => new URLSearchParams(mocks.params) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/admin/admin-api", () => ({ adminApi: mocks }));

const content = { id: 5, created_by: 2, creator: { id: 2, full_name: "Admin" }, title: "Tranh luận trong trường học", description: "Hãy trình bày quan điểm.", guidance: null, scope: "shared" as const, status: "available" as const, topics: [], argument_structure: null, created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" };
const listResponse = { data: [content], links: { first: "", last: "", prev: null, next: null }, meta: { current_page: 1, from: 1, last_page: 1, per_page: 12, to: 1, total: 1 } };

describe("AdminPracticeContents", () => {
  afterEach(cleanup);
  beforeEach(() => { vi.clearAllMocks(); mocks.params = ""; mocks.listContents.mockResolvedValue(listResponse); mocks.createContent.mockResolvedValue({ data: content, message: "Đã tạo." }); mocks.updateContentStatus.mockResolvedValue({ data: { ...content, status: "unavailable" }, message: "Đã cập nhật." }); });

  it("creates shared content without client-controlled scope or creator", async () => {
    render(<AdminPracticeContents />);
    await screen.findByText(content.title);
    fireEvent.click(screen.getByRole("button", { name: "Tạo nội dung" }));
    const dialog = screen.getByRole("dialog", { name: "Tạo nội dung dùng chung" });
    fireEvent.change(within(dialog).getByLabelText("Tiêu đề"), { target: { value: "Nội dung mới" } });
    fireEvent.change(within(dialog).getByLabelText("Mô tả"), { target: { value: "Mô tả mới" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Tạo nội dung" }));
    await waitFor(() => expect(mocks.createContent).toHaveBeenCalledWith({ title: "Nội dung mới", description: "Mô tả mới", guidance: null, topic_ids: [], argument_structure_id: null }));
  });

  it("confirms making shared content unavailable", async () => {
    render(<AdminPracticeContents />);
    fireEvent.click(await screen.findByRole("button", { name: "Ngừng cung cấp" }));
    const dialog = screen.getByRole("dialog", { name: "Ngừng cung cấp nội dung?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Ngừng cung cấp" }));
    await waitFor(() => expect(mocks.updateContentStatus).toHaveBeenCalledWith(5, "unavailable"));
  });

  it("trims filters and resets pagination when applying them", async () => {
    mocks.params = "page=3";
    render(<AdminPracticeContents />);
    await screen.findByText(content.title);

    fireEvent.change(screen.getByPlaceholderText("Tìm trong tiêu đề hoặc mô tả"), { target: { value: "  trách nhiệm  " } });
    fireEvent.change(screen.getByLabelText("Trạng thái"), { target: { value: "available" } });
    fireEvent.click(screen.getByRole("button", { name: "Tìm kiếm" }));

    expect(mocks.push).toHaveBeenCalledWith("/quan-tri/noi-dung?search=tr%C3%A1ch+nhi%E1%BB%87m&status=available");
  });
});
