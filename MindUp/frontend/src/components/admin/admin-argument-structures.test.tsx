import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminArgumentStructures } from "./admin-argument-structures";

const mocks = vi.hoisted(() => ({ listArgumentStructures: vi.fn(), createArgumentStructure: vi.fn(), updateArgumentStructure: vi.fn(), updateArgumentStructureStatus: vi.fn(), push: vi.fn(), pushToast: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/admin/admin-api", () => ({ adminApi: mocks }));

const structure = { id: 1, name: "P.R.E.P", description: null, status: "active" as const, steps: [{ id: 1, position: 1, title: "Luận điểm", prompt: "Nêu quan điểm" }], created_by: 2, creator: { id: 2, full_name: "Admin" }, created_at: "", updated_at: "" };
const response = { data: [structure], links: { first: "", last: "", prev: null, next: null }, meta: { current_page: 1, from: 1, last_page: 1, per_page: 12, to: 1, total: 1 } };

describe("AdminArgumentStructures", () => {
  beforeEach(() => { vi.clearAllMocks(); mocks.listArgumentStructures.mockResolvedValue(response); mocks.createArgumentStructure.mockResolvedValue({ data: structure, message: "Đã tạo." }); });
  it("creates an ordered argument structure", async () => {
    render(<AdminArgumentStructures />);
    await screen.findByRole("heading", { name: "P.R.E.P" });
    fireEvent.click(screen.getByRole("button", { name: "Tạo cấu trúc" }));
    const dialog = screen.getByRole("dialog", { name: "Tạo cấu trúc lập luận" });
    expect(dialog).toHaveClass("overflow-y-auto", "sm:max-w-2xl");
    fireEvent.click(within(dialog).getByRole("button", { name: "Thêm bước" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Thêm bước" }));
    expect(within(dialog).getAllByLabelText("Tên bước")).toHaveLength(3);
    fireEvent.click(within(dialog).getAllByRole("button", { name: "Xóa bước" })[1]);
    fireEvent.click(within(dialog).getAllByRole("button", { name: "Xóa bước" })[1]);
    fireEvent.change(within(dialog).getByLabelText("Tên cấu trúc"), { target: { value: "S.T.A.R" } });
    fireEvent.change(within(dialog).getByLabelText("Tên bước"), { target: { value: "Tình huống" } });
    fireEvent.change(within(dialog).getByLabelText("Gợi ý thực hiện"), { target: { value: "Nêu bối cảnh" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Lưu cấu trúc" }));
    await waitFor(() => expect(mocks.createArgumentStructure).toHaveBeenCalledWith({ name: "S.T.A.R", description: null, steps: [{ title: "Tình huống", prompt: "Nêu bối cảnh" }] }));
  });
});
