import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import { AdminUsers } from "./admin-users";

const mocks = vi.hoisted(() => ({ listUsers: vi.fn(), updateUserStatus: vi.fn(), push: vi.fn(), pushToast: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }), useSearchParams: () => new URLSearchParams("search=quang&status=active&page=2") }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/admin/admin-api", () => ({ adminApi: { listUsers: mocks.listUsers, updateUserStatus: mocks.updateUserStatus } }));

const user = { id: 11, full_name: "Quang Test", email: "quang@example.com", role: "user" as const, status: "active" as const, email_verified_at: "2026-01-01T00:00:00Z", created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" };
const response = { data: [user], links: { first: "", last: "", prev: null, next: null }, meta: { current_page: 2, from: 1, last_page: 2, per_page: 12, to: 1, total: 13 } };

describe("AdminUsers", () => {
  afterEach(cleanup);
  beforeEach(() => { vi.clearAllMocks(); mocks.listUsers.mockResolvedValue(response); mocks.updateUserStatus.mockResolvedValue({ data: { ...user, status: "locked" }, message: "Đã cập nhật." }); });

  it("loads users using server-side search, status and page", async () => {
    render(<AdminUsers />);
    expect(await screen.findByText("Quang Test")).toBeInTheDocument();
    expect(mocks.listUsers).toHaveBeenCalledWith({ page: 2, search: "quang", status: "active" });
  });

  it("confirms locking and updates the user status", async () => {
    render(<AdminUsers />);
    fireEvent.click(await screen.findByRole("button", { name: "Khóa tài khoản" }));
    const dialog = screen.getByRole("dialog", { name: "Khóa tài khoản này?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Khóa tài khoản" }));
    await waitFor(() => expect(mocks.updateUserStatus).toHaveBeenCalledWith(11, "locked"));
    expect(await screen.findByRole("button", { name: "Mở khóa" })).toBeInTheDocument();
  });

  it.each([
    [401, "Phiên đăng nhập đã hết hạn"],
    [403, "không có quyền quản trị"],
  ])("shows the correct access message for HTTP %i", async (status, message) => {
    mocks.listUsers.mockRejectedValue(new ApiError(status, "Raw response"));
    render(<AdminUsers />);
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});
