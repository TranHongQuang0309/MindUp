import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountManagement } from "./account-management";

const mocks = vi.hoisted(() => ({ updateProfile: vi.fn(), changePassword: vi.fn(), refreshUser: vi.fn(), pushToast: vi.fn() }));
vi.mock("@/components/auth/auth-provider", () => ({ useAuth: () => ({ user: { id: 11, full_name: "Quang Test", email: "old@example.com", role: "user", status: "active", email_verified_at: "2026-01-01T00:00:00Z" }, refreshUser: mocks.refreshUser }) }));
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ pushToast: mocks.pushToast }) }));
vi.mock("@/lib/auth/auth-api", () => ({ authApi: { updateProfile: mocks.updateProfile, changePassword: mocks.changePassword } }));

describe("AccountManagement", () => {
  afterEach(cleanup);
  beforeEach(() => { vi.clearAllMocks(); mocks.refreshUser.mockResolvedValue(null); mocks.updateProfile.mockResolvedValue({ data: {}, message: "Đã cập nhật." }); mocks.changePassword.mockResolvedValue({ message: "Đã đổi mật khẩu." }); });

  it("requires and submits the current password when email changes", async () => {
    render(<AccountManagement />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "new@example.com" } });
    fireEvent.change(screen.getAllByLabelText("Mật khẩu hiện tại")[0], { target: { value: "secret123" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu thông tin" }));
    await waitFor(() => expect(mocks.updateProfile).toHaveBeenCalledWith({ full_name: "Quang Test", email: "new@example.com", current_password: "secret123" }));
  });

  it("submits the password confirmation contract", async () => {
    render(<AccountManagement />);
    const currentPasswordFields = screen.getAllByLabelText("Mật khẩu hiện tại");
    fireEvent.change(currentPasswordFields[0], { target: { value: "old-secret" } });
    fireEvent.change(screen.getByLabelText("Mật khẩu mới"), { target: { value: "new-secret" } });
    fireEvent.change(screen.getByLabelText("Nhập lại mật khẩu mới"), { target: { value: "new-secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Đổi mật khẩu" }));
    await waitFor(() => expect(mocks.changePassword).toHaveBeenCalledWith({ current_password: "old-secret", password: "new-secret", password_confirmation: "new-secret" }));
  });
});
