"use client";

import { ArrowRight, UserRound } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";

type Variant = "header" | "hero" | "closing" | "footer";

export function LandingAccountActions({ variant }: { variant: Variant }) {
  const { status, user } = useAuth();

  if (status === "loading") {
    return <span className={variant === "footer" ? "text-sm text-ink-muted" : "inline-block h-11 w-40 animate-pulse rounded-xl bg-warm"}>Đang chuẩn bị…</span>;
  }

  if (status === "authenticated" && user) {
    const href = user.email_verified_at ? "/tong-quan" : "/xac-minh-email";
    const label = user.email_verified_at ? "Vào không gian luyện tập" : "Xác minh email";

    if (variant === "footer") {
      return (
        <>
          <Link href={href} className="hover:text-brand">
            {label}
          </Link>
          <Link href="/tai-khoan" className="hover:text-brand">
            Tài khoản của {user.full_name}
          </Link>
        </>
      );
    }

    return (
      <Link href={href} className={variant === "header" ? "inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-hover" : "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-coral-hover"}>
        <UserRound className="size-4" />
        {label}
        {variant !== "header" && <ArrowRight className="size-4" />}
      </Link>
    );
  }

  if (variant === "footer") {
    return (
      <>
        <Link href="/dang-nhap" className="hover:text-brand">
          Đăng nhập
        </Link>
        <Link href="/dang-ky" className="hover:text-brand">
          Đăng ký
        </Link>
      </>
    );
  }

  if (variant === "header") {
    return (
      <>
        <Link href="/dang-nhap" className="rounded-xl px-3 py-2.5 text-sm font-bold text-ink-secondary hover:bg-warm hover:text-ink">
          Đăng nhập
        </Link>
        <Link href="/dang-ky" className="rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-hover">
          Đăng ký
        </Link>
      </>
    );
  }

  return (
    <Link href="/dang-ky" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-coral-hover">
      Bắt đầu luyện tập <ArrowRight className="size-4" />
    </Link>
  );
}
