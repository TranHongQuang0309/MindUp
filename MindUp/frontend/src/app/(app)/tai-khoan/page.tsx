"use client";

import { useAuth } from "@/components/auth/auth-provider";
export default function AccountPage() {
  const { user } = useAuth();
  if (!user) return null;
  return <section><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-coral">Tài khoản</p><h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em] text-ink">Thông tin cá nhân</h1><div className="mt-7 max-w-2xl rounded-3xl border border-line bg-surface p-6"><dl className="grid gap-5 sm:grid-cols-2"><div><dt className="text-xs font-bold text-ink-muted">Họ và tên</dt><dd className="mt-1 text-sm font-bold text-ink">{user.full_name}</dd></div><div><dt className="text-xs font-bold text-ink-muted">Email</dt><dd className="mt-1 text-sm font-bold text-ink">{user.email}</dd></div><div><dt className="text-xs font-bold text-ink-muted">Trạng thái email</dt><dd className="mt-1 text-sm text-ink">{user.email_verified_at ? "Đã xác minh" : "Chưa xác minh"}</dd></div><div><dt className="text-xs font-bold text-ink-muted">Loại tài khoản</dt><dd className="mt-1 text-sm text-ink">{user.role === "admin" ? "Quản trị viên" : "Người dùng"}</dd></div></dl><p className="mt-6 border-t border-line pt-5 text-sm leading-6 text-ink-secondary">Chỉnh sửa hồ sơ và đổi mật khẩu sẽ được kết nối ở giai đoạn giao diện tài khoản; trang này chỉ hiển thị dữ liệu thật từ endpoint <code>/auth/me</code>.</p></div></section>;
}
