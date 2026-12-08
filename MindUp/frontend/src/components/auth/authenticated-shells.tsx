"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/layout/admin-shell";
import { AppShell } from "@/components/layout/app-shell";
import { NavigationGuardProvider } from "@/components/navigation-guard";
import { Banner } from "@/components/ui/banner";
import { useAuth } from "./auth-provider";
import { RequireAdmin, RequireAuth } from "./route-guards";

function ShellContent({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  if (!user) return null;
  const shellUser = {
    fullName: user.full_name,
    email: user.email,
    role: user.role,
  };
  const handleLogout = async () => {
    await logout();
    router.replace("/dang-nhap");
  };
  const verificationBanner = !user.email_verified_at ? <Banner tone="warning">Hãy xác minh email để bắt đầu luyện tập và lưu nội dung của bạn.</Banner> : undefined;
  return admin ? (
    <AdminShell user={shellUser} onLogout={handleLogout}>
      {children}
    </AdminShell>
  ) : (
    <AppShell user={shellUser} onLogout={handleLogout} banner={verificationBanner}>
      {children}
    </AppShell>
  );
}

export function AuthenticatedAppShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <NavigationGuardProvider>
        <ShellContent>{children}</ShellContent>
      </NavigationGuardProvider>
    </RequireAuth>
  );
}

export function AuthenticatedAdminShell({ children }: { children: ReactNode }) {
  return (
    <RequireAdmin>
      <ShellContent admin>{children}</ShellContent>
    </RequireAdmin>
  );
}
