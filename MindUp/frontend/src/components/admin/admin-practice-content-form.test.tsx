import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPracticeContentForm } from "./admin-practice-content-form";

const mocks = vi.hoisted(() => ({ createContent: vi.fn(), updateContent: vi.fn(), onSaved: vi.fn(), onCancel: vi.fn() }));

vi.mock("@/lib/admin/admin-api", () => ({ adminApi: mocks }));
vi.mock("@/components/practice-contents/practice-content-classification-fields", () => ({
  PracticeContentClassificationFields: ({ onTopicIdsChange, onStructureIdChange }: { onTopicIdsChange: (ids: number[]) => void; onStructureIdChange: (id: number) => void }) => (
    <button type="button" onClick={() => { onTopicIdsChange([3]); onStructureIdChange(4); }}>Chọn phân loại mẫu</button>
  ),
}));

const createdContent = {
  id: 5,
  created_by: 2,
  creator: { id: 2, full_name: "Admin" },
  title: "Có nên giới hạn điện thoại trong giờ học đại học?",
  description: "Điện thoại hỗ trợ tra cứu và kết nối, nhưng cũng có thể làm giảm sự tập trung trong lớp học. Hãy cân nhắc cách áp dụng phù hợp.",
  guidance: "Cân nhắc lợi ích, hạn chế, đối tượng chịu ảnh hưởng và điều kiện để một quy định có thể áp dụng công bằng.",
  scope: "shared" as const,
  status: "available" as const,
  topics: [],
  argument_structure: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("AdminPracticeContentForm", () => {
  afterEach(cleanup);
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createContent.mockResolvedValue({ data: createdContent, message: "Đã tạo." });
  });

  it("creates shared content without client-controlled scope or creator", async () => {
    render(<AdminPracticeContentForm onCancel={mocks.onCancel} onSaved={mocks.onSaved} />);

    fireEvent.change(screen.getByLabelText("Tiêu đề"), { target: { value: createdContent.title } });
    fireEvent.change(screen.getByLabelText("Mô tả bối cảnh"), { target: { value: createdContent.description } });
    fireEvent.change(screen.getByLabelText("Gợi ý tìm hiểu"), { target: { value: createdContent.guidance } });
    fireEvent.click(screen.getByRole("button", { name: "Chọn phân loại mẫu" }));
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Tạo nội dung" }));

    await waitFor(() => expect(mocks.createContent).toHaveBeenCalledWith({
      title: createdContent.title,
      description: createdContent.description,
      guidance: createdContent.guidance,
      topic_ids: [3],
      argument_structure_id: 4,
      quality_confirmed: true,
    }));
    expect(mocks.onSaved).toHaveBeenCalledWith(createdContent, "Đã tạo.");
  });
});
