import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminTopics } from "./admin-topics";

const mocks = vi.hoisted(() => ({ listTopics: vi.fn(), createTopic: vi.fn(), updateTopic: vi.fn(), updateTopicStatus: vi.fn(), push: vi.fn(), pushToast: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/admin/admin-api", () => ({ adminApi: mocks }));

const topic = { id: 1, name: "Giáo dục", slug: "giao-duc", description: "Các góc nhìn trong học tập", status: "active" as const, created_by: 2, creator: { id: 2, full_name: "Admin" }, created_at: "", updated_at: "" };
const response = { data: [topic], links: { first: "", last: "", prev: null, next: null }, meta: { current_page: 1, from: 1, last_page: 1, per_page: 12, to: 1, total: 1 } };

describe("AdminTopics", () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.listTopics.mockResolvedValue(response); mocks.createTopic.mockResolvedValue({ data: topic, message: "Đã tạo." }); });
  it("creates a topic from the management screen", async () => {
    render(<AdminTopics />);
    await screen.findByRole("heading", { name: "Giáo dục" });
    fireEvent.click(screen.getByRole("button", { name: "Tạo chủ đề" }));
    const dialog = screen.getByRole("dialog", { name: "Tạo chủ đề" });
    fireEvent.change(within(dialog).getByLabelText("Tên chủ đề"), { target: { value: "Công nghệ" } });
    fireEvent.change(within(dialog).getByLabelText("Mô tả"), { target: { value: "Các vấn đề công nghệ" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Lưu chủ đề" }));
    await waitFor(() => expect(mocks.createTopic).toHaveBeenCalledWith({ name: "Công nghệ", description: "Các vấn đề công nghệ" }));
  });
});
