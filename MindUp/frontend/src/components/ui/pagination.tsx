import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

export function Pagination({ page, lastPage, makeHref }: { page: number; lastPage: number; makeHref: (page: number) => string }) {
  if (lastPage <= 1) return null;
  return (
    <nav aria-label="Phân trang" className="flex items-center justify-between gap-4 border-t border-line pt-5">
      <Link href={makeHref(Math.max(1, page - 1))} aria-disabled={page === 1} tabIndex={page === 1 ? -1 : undefined} className={`inline-flex min-h-10 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-sm font-bold ${page === 1 ? "pointer-events-none opacity-45" : "hover:bg-warm"}`}><ChevronLeft className="size-4" /> Trước</Link>
      <span className="text-sm text-ink-secondary">Trang <strong className="text-ink">{page}</strong> / {lastPage}</span>
      <Link href={makeHref(Math.min(lastPage, page + 1))} aria-disabled={page === lastPage} tabIndex={page === lastPage ? -1 : undefined} className={`inline-flex min-h-10 items-center gap-2 rounded-xl border border-line-strong bg-surface px-3 text-sm font-bold ${page === lastPage ? "pointer-events-none opacity-45" : "hover:bg-warm"}`}>Sau <ChevronRight className="size-4" /></Link>
    </nav>
  );
}
