"use client";

import { KeyRound, MailCheck, Save, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { ApiError, type ValidationErrors } from "@/lib/api/client";
import { authApi } from "@/lib/auth/auth-api";

export function AccountManagement() {
  const { user, refreshUser } = useAuth();
  const { pushToast } = useToast();
  const [profile, setProfile] = useState({
    full_name: user?.full_name ?? "",
    email: user?.email ?? "",
    current_password: "",
  });
  const [profileErrors, setProfileErrors] = useState<ValidationErrors>({});
  const [profileMessage, setProfileMessage] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [password, setPassword] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<ValidationErrors>({});
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  if (!user) return null;
  const emailChanged = profile.email.trim().toLowerCase() !== user.email.toLowerCase();
  const errorFor = (errors: ValidationErrors, field: string) => errors[field]?.[0];

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileBusy(true);
    setProfileErrors({});
    setProfileMessage("");
    try {
      const response = await authApi.updateProfile({
        full_name: profile.full_name,
        email: profile.email,
        ...(emailChanged ? { current_password: profile.current_password } : {}),
      });
      await refreshUser();
      setProfile((current) => ({ ...current, current_password: "" }));
      pushToast(response.message ?? "Đã cập nhật thông tin cá nhân.");
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setProfileErrors(requestError.errors);
        setProfileMessage(requestError.message);
      } else setProfileMessage("Không thể cập nhật thông tin lúc này.");
    } finally {
      setProfileBusy(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordBusy(true);
    setPasswordErrors({});
    setPasswordMessage("");
    try {
      const response = await authApi.changePassword(password);
      setPassword({
        current_password: "",
        password: "",
        password_confirmation: "",
      });
      pushToast(response.message ?? "Đã đổi mật khẩu. Bạn vẫn có thể tiếp tục sử dụng tài khoản này.");
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setPasswordErrors(requestError.errors);
        setPasswordMessage(requestError.message);
      } else setPasswordMessage("Không thể đổi mật khẩu lúc này.");
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <section>
      <div className="max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">Tài khoản của bạn</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">Thông tin cá nhân</h1>
        <p className="mt-4 text-base leading-7 text-ink-secondary">Cập nhật cách MindUp gọi bạn, địa chỉ đăng nhập và mật khẩu bảo vệ tài khoản.</p>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <form onSubmit={updateProfile} noValidate className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-7">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <UserRound className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">Hồ sơ</h2>
              <p className="text-sm text-ink-muted">Tên hiển thị và email đăng nhập</p>
            </div>
          </div>
          {profileMessage && (
            <div className="mt-5">
              <Banner tone="error">{profileMessage}</Banner>
            </div>
          )}
          <div className="mt-6 space-y-5">
            <Field
              id="profile-full-name"
              label="Họ và tên"
              value={profile.full_name}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  full_name: event.target.value,
                }));
                setProfileErrors((current) => ({ ...current, full_name: [] }));
              }}
              error={errorFor(profileErrors, "full_name")}
              maxLength={100}
              autoComplete="name"
              required
              disabled={profileBusy}
            />
            <Field
              id="profile-email"
              label="Email"
              type="email"
              value={profile.email}
              onChange={(event) => {
                setProfile((current) => ({
                  ...current,
                  email: event.target.value,
                }));
                setProfileErrors((current) => ({ ...current, email: [] }));
              }}
              error={errorFor(profileErrors, "email")}
              maxLength={255}
              autoComplete="email"
              required
              disabled={profileBusy}
            />
            {emailChanged && (
              <Field
                id="profile-current-password"
                label="Mật khẩu hiện tại"
                type="password"
                value={profile.current_password}
                onChange={(event) => {
                  setProfile((current) => ({
                    ...current,
                    current_password: event.target.value,
                  }));
                  setProfileErrors((current) => ({
                    ...current,
                    current_password: [],
                  }));
                }}
                error={errorFor(profileErrors, "current_password")}
                hint="Cần xác nhận mật khẩu khi đổi email."
                autoComplete="current-password"
                required
                disabled={profileBusy}
              />
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <MailCheck className="size-4 text-brand" /> {user.email_verified_at ? "Email đã xác minh" : "Email chưa xác minh"}
            </div>
            <Button type="submit" variant="primary" icon={<Save className="size-4" />} loading={profileBusy}>
              Lưu thông tin
            </Button>
          </div>
        </form>

        <form onSubmit={changePassword} noValidate className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-7">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-ai text-[#6551a3]">
              <KeyRound className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">Đổi mật khẩu</h2>
              <p className="text-sm text-ink-muted">Các phiên đăng nhập khác sẽ bị thu hồi</p>
            </div>
          </div>
          {passwordMessage && (
            <div className="mt-5">
              <Banner tone="error">{passwordMessage}</Banner>
            </div>
          )}
          <div className="mt-6 space-y-5">
            <Field
              id="password-current"
              label="Mật khẩu hiện tại"
              type="password"
              value={password.current_password}
              onChange={(event) => {
                setPassword((current) => ({
                  ...current,
                  current_password: event.target.value,
                }));
                setPasswordErrors((current) => ({
                  ...current,
                  current_password: [],
                }));
              }}
              error={errorFor(passwordErrors, "current_password")}
              autoComplete="current-password"
              required
              disabled={passwordBusy}
            />
            <Field
              id="password-new"
              label="Mật khẩu mới"
              type="password"
              value={password.password}
              onChange={(event) => {
                setPassword((current) => ({
                  ...current,
                  password: event.target.value,
                }));
                setPasswordErrors((current) => ({ ...current, password: [] }));
              }}
              error={errorFor(passwordErrors, "password")}
              hint="Tối thiểu 8 ký tự, tối đa 72 byte."
              minLength={8}
              autoComplete="new-password"
              required
              disabled={passwordBusy}
            />
            <Field
              id="password-confirmation"
              label="Nhập lại mật khẩu mới"
              type="password"
              value={password.password_confirmation}
              onChange={(event) => {
                setPassword((current) => ({
                  ...current,
                  password_confirmation: event.target.value,
                }));
                setPasswordErrors((current) => ({
                  ...current,
                  password_confirmation: [],
                }));
              }}
              error={errorFor(passwordErrors, "password_confirmation")}
              minLength={8}
              autoComplete="new-password"
              required
              disabled={passwordBusy}
            />
          </div>
          <div className="mt-6 flex justify-end border-t border-line pt-5">
            <Button type="submit" variant="brand" icon={<KeyRound className="size-4" />} loading={passwordBusy}>
              Đổi mật khẩu
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
