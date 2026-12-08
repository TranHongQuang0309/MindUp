"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthLayout } from "@/components/layout/auth-layout";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { ApiError, type ValidationErrors } from "@/lib/api/client";
import { authApi } from "@/lib/auth/auth-api";
import { useAuth } from "./auth-provider";

function errorFor(errors: ValidationErrors, name: string) {
  return errors[name]?.[0];
}
function safeNext(value?: string) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/tong-quan";
}

function PasswordField({ id, label, name, value, onChange, error, autoComplete }: { id: string; label: string; name?: string; value: string; onChange: (value: string) => void; error?: string; autoComplete: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Field id={id} name={name} label={label} type={visible ? "text" : "password"} value={value} onChange={(event) => onChange(event.target.value)} error={error} autoComplete={autoComplete} className="pr-12" required />
      <button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"} className="absolute right-2.5 top-8 rounded-lg p-2 text-ink-muted hover:bg-warm hover:text-ink">
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function LoginForm({ next, registered, passwordReset }: { next?: string; registered?: boolean; passwordReset?: boolean }) {
  const router = useRouter();
  const { login, sessionIssue, clearSessionIssue } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    clearSessionIssue();
    try {
      const user = await login({ email, password });
      router.replace(!user.email_verified_at ? "/xac-minh-email" : user.role === "admin" && safeNext(next) === "/tong-quan" ? "/quan-tri/noi-dung" : safeNext(next));
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors);
        setMessage(error.message);
      } else setMessage("Không thể đăng nhập lúc này.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthLayout title="Chào bạn quay lại" description="Đăng nhập để tiếp tục các phiên luyện tập và nội dung của bạn.">
      <div className="space-y-4">
        {registered && <Banner tone="success">Tài khoản đã được tạo. Hãy đăng nhập để tiếp tục xác minh email.</Banner>}
        {passwordReset && <Banner tone="success">Mật khẩu đã được đặt lại. Hãy đăng nhập bằng mật khẩu mới.</Banner>}
        {sessionIssue === "forbidden" && (
          <Banner tone="error" title="Tài khoản đang tạm khóa">
            Bạn chưa thể đăng nhập lúc này. Vui lòng liên hệ quản trị viên nếu bạn cần hỗ trợ.
          </Banner>
        )}
        {message && <Banner tone="error">{message}</Banner>}
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field id="login-email" name="email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errorFor(errors, "email")} autoComplete="email" placeholder="ten@example.com" required />
          <PasswordField id="login-password" name="password" label="Mật khẩu" value={password} onChange={setPassword} error={errorFor(errors, "password")} autoComplete="current-password" />
          <div className="flex justify-end">
            <Link href="/quen-mat-khau" className="text-xs font-bold text-brand hover:underline">
              Quên mật khẩu?
            </Link>
          </div>
          <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">
            Đăng nhập
          </Button>
        </form>
        <p className="text-center text-sm text-ink-secondary">
          Chưa có tài khoản?{" "}
          <Link href="/dang-ky" className="font-bold text-brand hover:underline">
            Đăng ký
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState({
    full_name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (name: keyof typeof values, value: string) => setValues((current) => ({ ...current, [name]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      await authApi.register(values);
      router.replace("/dang-nhap?registered=1");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors);
        setMessage(error.message);
      } else setMessage("Không thể tạo tài khoản lúc này.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthLayout title="Tạo tài khoản MindUp" description="Tạo tài khoản để lưu bài viết, bản ghi và hành trình luyện tập của bạn.">
      <div className="space-y-4">
        {message && <Banner tone="error">{message}</Banner>}
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field id="register-name" label="Họ và tên" value={values.full_name} onChange={(event) => set("full_name", event.target.value)} error={errorFor(errors, "full_name")} autoComplete="name" maxLength={100} required />
          <Field id="register-email" label="Email" type="email" value={values.email} onChange={(event) => set("email", event.target.value)} error={errorFor(errors, "email")} autoComplete="email" required />
          <PasswordField id="register-password" label="Mật khẩu" value={values.password} onChange={(value) => set("password", value)} error={errorFor(errors, "password")} autoComplete="new-password" />
          <PasswordField id="register-confirmation" label="Nhập lại mật khẩu" value={values.password_confirmation} onChange={(value) => set("password_confirmation", value)} error={errorFor(errors, "password_confirmation")} autoComplete="new-password" />
          <p className="text-xs leading-5 text-ink-muted">Mật khẩu có ít nhất 8 ký tự và không vượt quá 72 byte.</p>
          <Button type="submit" variant="primary" size="lg" loading={busy} className="w-full">
            Tạo tài khoản
          </Button>
        </form>
        <p className="text-center text-sm text-ink-secondary">
          Đã có tài khoản?{" "}
          <Link href="/dang-nhap" className="font-bold text-brand hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      const response = await authApi.forgotPassword(email);
      setMessage(response.message);
      setSuccess(true);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors);
        setMessage(error.message);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthLayout title="Khôi phục mật khẩu" description="Nhập email đã đăng ký để nhận hướng dẫn tạo mật khẩu mới.">
      <div className="space-y-4">
        {message && <Banner tone={success ? "success" : "error"}>{message}</Banner>}
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field id="forgot-email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errorFor(errors, "email")} autoComplete="email" required />
          <Button type="submit" size="lg" loading={busy} className="w-full">
            Gửi liên kết đặt lại
          </Button>
        </form>
        <Link href="/dang-nhap" className="block text-center text-sm font-bold text-brand hover:underline">
          Quay lại đăng nhập
        </Link>
      </div>
    </AuthLayout>
  );
}

export function ResetPasswordForm({ token = "", email: initialEmail = "" }: { token?: string; email?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      await authApi.resetPassword({
        email,
        token,
        password,
        password_confirmation: confirmation,
      });
      router.replace("/dang-nhap?reset=1");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors);
        setMessage(error.message);
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <AuthLayout title="Đặt mật khẩu mới" description="Chọn mật khẩu mới để tiếp tục sử dụng MindUp.">
      <div className="space-y-4">
        {!token && <Banner tone="warning">Liên kết đang thiếu mã đặt lại mật khẩu. Hãy mở lại đúng liên kết trong email.</Banner>}
        {message && <Banner tone="error">{message}</Banner>}
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field id="reset-email" label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errorFor(errors, "email")} autoComplete="email" required />
          <PasswordField id="reset-password" label="Mật khẩu mới" value={password} onChange={setPassword} error={errorFor(errors, "password")} autoComplete="new-password" />
          <PasswordField id="reset-confirmation" label="Nhập lại mật khẩu mới" value={confirmation} onChange={setConfirmation} error={errorFor(errors, "password_confirmation")} autoComplete="new-password" />
          <Button type="submit" variant="primary" size="lg" loading={busy} disabled={!token} className="w-full">
            Đặt lại mật khẩu
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}

export function VerifyEmailPageContent() {
  const router = useRouter();
  const { user, status, refreshUser, logout } = useAuth();
  const { pushToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/dang-nhap");
    else if (user?.email_verified_at) router.replace(user.role === "admin" ? "/quan-tri/noi-dung" : "/tong-quan");
  }, [status, user, router]);
  if (status === "loading" || !user || user.email_verified_at)
    return (
      <AuthLayout title="Đang kiểm tra tài khoản" description="MindUp đang khôi phục phiên đăng nhập.">
        <p className="text-sm text-ink-secondary">Vui lòng chờ một chút…</p>
      </AuthLayout>
    );
  async function resend() {
    setBusy(true);
    setMessage("");
    try {
      const response = await authApi.resendVerification();
      setMessage(response.message);
      pushToast(response.message);
    } catch (error) {
      if (error instanceof ApiError) setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function checked() {
    const updated = await refreshUser();
    if (updated?.email_verified_at) router.replace(updated.role === "admin" ? "/quan-tri/noi-dung" : "/tong-quan");
    else setMessage("Email chưa được xác minh. Hãy mở đúng liên kết trong email rồi kiểm tra lại.");
  }
  return (
    <AuthLayout title="Xác minh email" description={`Liên kết xác minh đã được gửi tới ${user.email}.`}>
      <div className="space-y-4">
        <Banner tone="info">Mở liên kết trong email bằng trình duyệt bạn đang dùng. Sau khi xác minh, quay lại đây để tiếp tục.</Banner>
        {message && <Banner tone="warning">{message}</Banner>}
        <Button onClick={checked} size="lg" className="w-full">
          Tôi đã xác minh
        </Button>
        <Button onClick={resend} variant="secondary" size="lg" loading={busy} className="w-full">
          Gửi lại liên kết
        </Button>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/dang-nhap");
          }}
          className="block w-full text-center text-sm font-bold text-ink-secondary hover:text-ink"
        >
          Đăng xuất để dùng tài khoản khác
        </button>
      </div>
    </AuthLayout>
  );
}
