import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { PracticeContentList } from "./practice-content-list";

const apiMocks = vi.hoisted(() => ({
  listAvailable: vi.fn(),
  listPersonal: vi.fn(),
  listTopics: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams("page=1"),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/practice-contents/practice-content-api", () => ({
  practiceContentApi: {
    ...apiMocks,
    getAvailable: vi.fn(),
    getPersonal: vi.fn(),
    random: vi.fn(),
  },
}));

const emptyResponse = {
  data: [],
  links: { first: "", last: "", prev: null, next: null },
  meta: { current_page: 1, from: null, last_page: 1, per_page: 12, to: null, total: 0 },
};

describe("PracticeContentList", () => {
  afterEach(cleanup);

  beforeEach(() => {
    apiMocks.listAvailable.mockReset();
    apiMocks.listPersonal.mockReset();
    apiMocks.listTopics.mockReset();
    apiMocks.listTopics.mockResolvedValue({ data: [] });
  });

  it("shows a loading state while the API request is pending", () => {
    apiMocks.listAvailable.mockReturnValue(new Promise(() => undefined));
    render(<PracticeContentList mode="available" />);
    expect(screen.getByLabelText("Đang tải danh sách nội dung")).toHaveAttribute("aria-busy", "true");
  });

  it("shows the personal empty state from an empty API page", async () => {
    apiMocks.listPersonal.mockResolvedValue(emptyResponse);
    render(<PracticeContentList mode="personal" />);
    expect(await screen.findByRole("heading", { name: "Bạn chưa có nội dung riêng" })).toBeInTheDocument();
    expect(apiMocks.listPersonal).toHaveBeenCalledWith(1, 12, []);
  });

  it("uses the aggregate topic as the default unfiltered selection", async () => {
    apiMocks.listAvailable.mockResolvedValue(emptyResponse);
    apiMocks.listTopics.mockResolvedValue({
      data: [{ id: 1, name: "Tổng hợp", slug: "tong-hop", description: null, status: "active", created_at: "", updated_at: "" }],
    });

    render(<PracticeContentList mode="available" />);

    expect(await screen.findByRole("button", { name: "Tổng hợp" })).toHaveAttribute("aria-pressed", "true");
    expect(apiMocks.listAvailable).toHaveBeenCalledWith(1, 12, []);
  });

  it("shows a safe error and a retry action when the API fails", async () => {
    apiMocks.listAvailable.mockRejectedValue(new ApiError(0, "Không thể kết nối máy chủ."));
    render(<PracticeContentList mode="available" />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Không thể kết nối máy chủ.");
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument();
  });
});
