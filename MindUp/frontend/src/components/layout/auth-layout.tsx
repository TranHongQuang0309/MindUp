import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { MindUpLogo } from "@/components/brand/mindup-logo";

export function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-canvas px-4 py-8 sm:py-12">
      <div className="studio-grid absolute inset-y-0 right-0 hidden w-1/2 opacity-45 lg:block" />
      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-7 flex items-center justify-between gap-4"><MindUpLogo /><Link href="/" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-bold text-ink-secondary hover:bg-warm hover:text-ink"><ArrowLeft className="size-4" />Trang giới thiệu</Link></div>
        <section className="rounded-3xl border border-line bg-surface p-6 shadow-xl shadow-ink/5 sm:p-8">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.035em] text-ink">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-ink-secondary">{description}</p>
          <div className="mt-7">{children}</div>
        </section>
      </div>
    </main>
  );
}
