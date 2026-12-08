"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Banner } from "@/components/ui/banner";
import { PageSkeleton } from "@/components/ui/skeleton";
import { useAuth } from "./auth-provider";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/dang-nhap?next=${encodeURIComponent(pathname)}`);
    else if (status === "authenticated" && user && !user.email_verified_at) router.replace("/xac-minh-email");
  }, [status, user, router, pathname]);
  if (status === "loading" || !user || !user.email_verified_at)
    return (
      <div className="mx-auto max-w-3xl p-6">
        <PageSkeleton />
      </div>
    );
  return children;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/dang-nhap?next=${encodeURIComponent(pathname)}`);
    else if (status === "authenticated" && user && !user.email_verified_at) router.replace("/xac-minh-email");
    else if (status === "authenticated" && user?.role !== "admin") router.replace("/tong-quan");
  }, [status, user, router, pathname]);
  if (status === "loading" || !user || user.role !== "admin" || !user.email_verified_at)
    return (
      <div className="mx-auto max-w-3xl p-6">
        <PageSkeleton />
      </div>
    );
  return children;
}

export function AuthIssueBanner() {
  const { sessionIssue } = useAuth();
  if (sessionIssue !== "forbidden") return null;
  return (
    <Banner tone="error" title="Bạn chưa thể truy cập trang này">
      Tài khoản hiện không có quyền sử dụng khu vực này. Vui lòng liên hệ quản trị viên nếu bạn cần hỗ trợ.
    </Banner>
  );
}
