import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { PersonalPracticeContentForm } from "./personal-practice-content-form";

const mocks = vi.hoisted(() => ({ createPersonal: vi.fn(), listTopics: vi.fn(), listArgumentStructures: vi.fn(), push: vi.fn(), pushToast: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/practice-contents/practice-content-api", () => ({
  practiceContentApi: { createPersonal: mocks.createPersonal, updatePersonal: vi.fn(), getPersonal: vi.fn(), listTopics: mocks.listTopics, listArgumentStructures: mocks.listArgumentStructures },
}));

describe("PersonalPracticeContentForm", () => {
  afterEach(cleanup);
  beforeEach(() => {
    mocks.createPersonal.mockReset();
    mocks.push.mockReset();
    mocks.listTopics.mockResolvedValue({ data: [] });
    mocks.listArgumentStructures.mockResolvedValue({ data: [] });
  });

  it("keeps form values and shows field errors after validation fails", async () => {
    mocks.createPersonal.mockRejectedValue(new ApiError(422, "Dữ liệu không hợp lệ.", {
      title: ["Tiêu đề không hợp lệ."],
    }));
    render(<PersonalPracticeContentForm />);

    fireEvent.change(screen.getByLabelText("Tiêu đề"), { target: { value: "Chủ đề đang soạn" } });
    fireEvent.change(screen.getByLabelText("Mô tả"), { target: { value: "Mô tả vẫn phải được giữ lại" } });
    fireEvent.click(screen.getByRole("button", { name: "Tạo nội dung" }));

    expect(await screen.findByText("Tiêu đề không hợp lệ.")).toBeInTheDocument();
    expect(screen.getByLabelText("Tiêu đề")).toHaveValue("Chủ đề đang soạn");
    expect(screen.getByLabelText("Mô tả")).toHaveValue("Mô tả vẫn phải được giữ lại");
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("submits selected topics and argument structure", async () => {
    mocks.listTopics.mockResolvedValue({ data: [{ id: 3, name: "Giáo dục", slug: "giao-duc", description: null, status: "active", created_at: "", updated_at: "" }] });
    mocks.listArgumentStructures.mockResolvedValue({ data: [{ id: 4, name: "P.R.E.P", description: null, status: "active", steps: [], created_at: "", updated_at: "" }] });
    mocks.createPersonal.mockResolvedValue({ data: { id: 9 }, message: "Đã tạo." });
    render(<PersonalPracticeContentForm />);
    fireEvent.change(screen.getByLabelText("Tiêu đề"), { target: { value: "Đi làm thêm" } });
    fireEvent.change(screen.getByLabelText("Mô tả"), { target: { value: "Trình bày quan điểm" } });
    fireEvent.click(await screen.findByText("Giáo dục"));
    fireEvent.change(screen.getByLabelText("Cấu trúc lập luận"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Tạo nội dung" }));
    await waitFor(() => expect(mocks.createPersonal).toHaveBeenCalledWith({ title: "Đi làm thêm", description: "Trình bày quan điểm", guidance: null, topic_ids: [3], argument_structure_id: 4 }));
  });
});
