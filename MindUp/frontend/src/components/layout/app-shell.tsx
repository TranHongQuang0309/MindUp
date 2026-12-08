"use client";

import { BookOpenText, FolderHeart, History, Home, LogOut, Menu, Shield, UserRound, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { MindUpLogo } from "@/components/brand/mindup-logo";
import { NavigationGuardLink, useNavigationGuard } from "@/components/navigation-guard";
import { Button } from "@/components/ui/button";

export type ShellUser = { fullName: string; email: string; role: "user" | "admin" };
const userLinks = [
  { href: "/tong-quan", label: "Tổng quan", icon: Home },
  { href: "/luyen-tap", label: "Luyện tập mới", icon: BookOpenText },
  { href: "/noi-dung-cua-toi", label: "Nội dung của tôi", icon: FolderHeart },
  { href: "/lich-su", label: "Lịch sử luyện tập", icon: History },
  { href: "/tai-khoan", label: "Tài khoản", icon: UserRound },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <nav aria-label="Điều hướng tài khoản" className="space-y-1">{userLinks.map(({ href, label, icon: Icon }) => { const active = pathname === href || pathname.startsWith(`${href}/`); return <NavigationGuardLink key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${active ? "bg-brand-soft text-brand" : "text-ink-secondary hover:bg-warm hover:text-ink"}`}><Icon className="size-4" /><span>{label}</span></NavigationGuardLink>; })}</nav>;
}

export function AppShell({ user, children, banner, onLogout }: { user: ShellUser; children: ReactNode; banner?: ReactNode; onLogout?: () => void }) {
  const [open, setOpen] = useState(false);
  const { requestAction } = useNavigationGuard();
  useEffect(() => { if (!open) return; const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false); document.addEventListener("keydown", close); return () => document.removeEventListener("keydown", close); }, [open]);
  return (
    <div className="min-h-screen bg-canvas lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-20 items-center border-b border-line px-5"><MindUpLogo /></div>
        <div className="flex-1 overflow-y-auto p-3 pt-5"><NavLinks />{user.role === "admin" && <div className="mt-5 border-t border-line pt-5"><NavigationGuardLink href="/quan-tri/noi-dung" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold text-coral hover:bg-coral-soft"><Shield className="size-4" />Khu quản trị</NavigationGuardLink></div>}</div>
        <div className="border-t border-line bg-subtle p-4"><div className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand font-bold text-white">{user.fullName.trim().charAt(0).toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-bold text-ink">{user.fullName}</p><p className="truncate text-xs text-ink-muted">{user.email}</p></div></div>{onLogout && <Button variant="ghost" size="sm" className="mt-3 w-full justify-start" icon={<LogOut className="size-4" />} onClick={() => requestAction(onLogout)}>Đăng xuất</Button>}</div>
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur lg:hidden"><MindUpLogo compact /><button type="button" onClick={() => setOpen(true)} aria-label="Mở điều hướng" aria-expanded={open} className="rounded-xl border border-line p-2.5 text-ink"><Menu className="size-5" /></button></header>
      {open && <div className="fixed inset-0 z-50 bg-ink/45 lg:hidden" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}><aside role="dialog" aria-modal="true" aria-label="Điều hướng" className="flex h-full w-[min(19rem,86vw)] flex-col bg-surface shadow-2xl"><div className="flex h-16 items-center justify-between border-b border-line px-4"><MindUpLogo compact /><button type="button" onClick={() => setOpen(false)} aria-label="Đóng điều hướng" className="rounded-lg p-2 text-ink-muted hover:bg-warm"><X className="size-5" /></button></div><div className="flex-1 overflow-y-auto p-3 pt-5"><NavLinks onNavigate={() => setOpen(false)} />{user.role === "admin" && <NavigationGuardLink onClick={() => setOpen(false)} href="/quan-tri/noi-dung" className="mt-5 flex min-h-11 items-center gap-3 border-t border-line px-3 pt-5 text-sm font-bold text-coral"><Shield className="size-4" />Khu quản trị</NavigationGuardLink>}</div><div className="safe-bottom border-t border-line p-4"><p className="truncate text-sm font-bold">{user.fullName}</p>{onLogout && <Button variant="secondary" className="mt-3 w-full" onClick={() => requestAction(onLogout)}>Đăng xuất</Button>}</div></aside></div>}
      <div>{banner && <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">{banner}</div>}<main className="mx-auto min-h-[calc(100vh-4rem)] max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:min-h-screen">{children}</main></div>
    </div>
  );
}
