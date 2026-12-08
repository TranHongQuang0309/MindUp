import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPracticeContents } from "./admin-practice-contents";

const mocks = vi.hoisted(() => ({ listContents: vi.fn(), createContent: vi.fn(), updateContent: vi.fn(), updateContentStatus: vi.fn(), push: vi.fn(), pushToast: vi.fn(), params: "" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }), useSearchParams: () => new URLSearchParams(mocks.params) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/admin/admin-api", () => ({ adminApi: mocks }));
vi.mock("@/components/practice-contents/practice-content-classification-fields", () => ({
  PracticeContentClassificationFields: ({ onTopicIdsChange, onStructureIdChange }: { onTopicIdsChange: (ids: number[]) => void; onStructureIdChange: (id: number) => void }) => (
    <button type="button" onClick={() => { onTopicIdsChange([3]); onStructureIdChange(4); }}>Chọn phân loại mẫu</button>
  ),
}));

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
    fireEvent.change(within(dialog).getByLabelText("Tiêu đề"), { target: { value: "Có nên giới hạn điện thoại trong giờ học đại học?" } });
    fireEvent.change(within(dialog).getByLabelText("Mô tả bối cảnh"), { target: { value: "Điện thoại hỗ trợ tra cứu và kết nối, nhưng cũng có thể làm giảm sự tập trung trong lớp học. Hãy cân nhắc cách áp dụng phù hợp." } });
    fireEvent.change(within(dialog).getByLabelText("Gợi ý tìm hiểu"), { target: { value: "Cân nhắc lợi ích, hạn chế, đối tượng chịu ảnh hưởng và điều kiện để một quy định có thể áp dụng công bằng." } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Chọn phân loại mẫu" }));
    within(dialog).getAllByRole("checkbox").forEach((checkbox) => fireEvent.click(checkbox));
    fireEvent.click(within(dialog).getByRole("button", { name: "Tạo nội dung" }));
    await waitFor(() => expect(mocks.createContent).toHaveBeenCalledWith(expect.objectContaining({
      title: "Có nên giới hạn điện thoại trong giờ học đại học?",
      topic_ids: [3],
      argument_structure_id: 4,
      quality_checklist: expect.objectContaining({ title_is_neutral: true, language_and_rights_are_safe: true }),
    })));
  });

  it("confirms making shared content unavailable", async () => {
    render(<AdminPracticeContents />);
    fireEvent.click(await screen.findByRole("button", { name: "Ngừng cung cấp" }));
    const dialog = screen.getByRole("dialog", { name: "Ngừng cung cấp nội dung?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Ngừng cung cấp" }));
    await waitFor(() => expect(mocks.updateContentStatus).toHaveBeenCalledWith(5, "unavailable", undefined));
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
