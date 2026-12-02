import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { PersonalPracticeContentForm } from "./personal-practice-content-form";

const mocks = vi.hoisted(() => ({ createPersonal: vi.fn(), push: vi.fn(), pushToast: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/practice-contents/practice-content-api", () => ({
  practiceContentApi: { createPersonal: mocks.createPersonal, updatePersonal: vi.fn(), getPersonal: vi.fn() },
}));

describe("PersonalPracticeContentForm", () => {
  beforeEach(() => {
    mocks.createPersonal.mockReset();
    mocks.push.mockReset();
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
});
