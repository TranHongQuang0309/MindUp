"use client";

import { ArrowLeft, BookMarked, ListTree, Tags, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell, type ShellUser } from "./app-shell";

const links = [
  {
    href: "/quan-tri/noi-dung",
    label: "Thư viện luyện tập",
    icon: BookMarked,
  },
  { href: "/quan-tri/chu-de", label: "Chủ đề", icon: Tags },
  {
    href: "/quan-tri/cau-truc-lap-luan",
    label: "Cấu trúc lập luận",
    icon: ListTree,
  },
  {
    href: "/quan-tri/nguoi-dung",
    label: "Tài khoản người dùng",
    icon: UsersRound,
  },
];

export function AdminShell({ user, children, onLogout }: { user: ShellUser; children: ReactNode; onLogout?: () => void }) {
  const pathname = usePathname();
  return (
    <AppShell user={user} onLogout={onLogout}>
      <div className="mb-7 rounded-3xl border border-[#efc0b5] bg-coral-soft p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-coral">Quản lý MindUp</p>
            <p className="mt-1 text-sm text-ink-secondary">Quản lý thư viện luyện tập, chủ đề và tài khoản người dùng.</p>
          </div>
          <Link href="/tong-quan" className="inline-flex items-center gap-2 text-sm font-bold text-ink-secondary hover:text-ink">
            <ArrowLeft className="size-4" />
            Trở lại MindUp
          </Link>
        </div>
        <nav aria-label="Điều hướng quản trị" className="mt-4 flex flex-wrap gap-2">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold ${active ? "bg-coral text-white" : "bg-surface text-ink-secondary hover:text-ink"}`}>
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      {children}
    </AppShell>
  );
}
