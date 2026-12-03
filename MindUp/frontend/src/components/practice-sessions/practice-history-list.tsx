"use client";

import { ArrowRight, BookOpenText, Clock3, History, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import type { PaginatedResponse } from "@/lib/practice-contents/types";
import { practiceSessionApi } from "@/lib/practice-sessions/practice-session-api";
import type { PracticeSessionStatus, PracticeSessionSummary } from "@/lib/practice-sessions/types";

const filters: Array<{ label: string; value?: PracticeSessionStatus }> = [
  { label: "Tất cả" },
  { label: "Đang luyện tập", value: "in_progress" },
  { label: "Đã hoàn thành", value: "completed" },
];

const parsePage = (value: string | null) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

const parseStatus = (value: string | null): PracticeSessionStatus | undefined =>
  value === "in_progress" || value === "completed" ? value : undefined;

const formatDate = (value: string) => new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
  timeStyle: "short",
}).format(new Date(value));

const formatDuration = (seconds: number | null) => {
  if (!seconds) return "Không giới hạn thời gian";
  return `${Math.round(seconds / 60)} phút`;
};

function HistorySkeleton() {
  return (
    <div aria-label="Đang tải lịch sử luyện tập" aria-busy="true" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="rounded-3xl border border-line bg-surface p-5">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="mt-5 h-7 w-4/5" />
          <Skeleton className="mt-5 h-4 w-3/5" />
          <Skeleton className="mt-2 h-4 w-2/3" />
          <Skeleton className="mt-7 h-11 w-full" />
        </div>
      ))}
    </div>
  );
}

function filterHref(status?: PracticeSessionStatus, page = 1) {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  const suffix = query.toString();
  return suffix ? `/lich-su?${suffix}` : "/lich-su";
}

export function PracticeHistoryList() {
  const searchParams = useSearchParams();
  const page = parsePage(searchParams.get("page"));
  const status = parseStatus(searchParams.get("status"));
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${page}:${status ?? "all"}:${reloadKey}`;
  const [state, setState] = useState<{
    key: string;
    result: PaginatedResponse<PracticeSessionSummary> | null;
    error: string | null;
  }>({ key: "", result: null, error: null });
  const current = state.key === requestKey ? state : null;

  useEffect(() => {
    let active = true;
    practiceSessionApi.list(page, status)
      .then((result) => {
        if (active) setState({ key: requestKey, result, error: null });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          key: requestKey,
          result: null,
          error: error instanceof ApiError ? error.message : "Không thể tải lịch sử luyện tập.",
        });
      });
    return () => { active = false; };
  }, [page, requestKey, status]);

  const result = current?.result ?? null;
  const error = current?.error ?? null;

  return (
    <section>
      <div className="max-w-3xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">Hành trình của bạn</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">Lịch sử luyện tập</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-ink-secondary">Xem lại những điều bạn đã viết, nghe lại bản ghi và tiếp tục phát triển một phiên bất cứ lúc nào.</p>
      </div>

      <nav aria-label="Lọc lịch sử theo trạng thái" className="mt-8 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const active = status === filter.value;
          return (
            <Link key={filter.label} href={filterHref(filter.value)} aria-current={active ? "page" : undefined} className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${active ? "border-brand bg-brand text-white" : "border-line-strong bg-surface text-ink-secondary hover:border-brand-border hover:text-brand"}`}>
              {filter.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-7 border-b border-line pb-4">
        <h2 className="font-display text-2xl font-semibold text-ink">Các phiên của bạn</h2>
        {result && <p className="mt-1 text-sm text-ink-muted">{result.meta.total} phiên luyện tập</p>}
      </div>

      <div className="mt-6" aria-live="polite">
        {!result && !error && <HistorySkeleton />}
        {error && (
          <Banner tone="error" title="Không tải được lịch sử" action={<Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button>}>
            {error}
          </Banner>
        )}
        {result?.data.length === 0 && (
          <EmptyState
            icon={<History className="size-5" />}
            title={status ? "Không có phiên phù hợp" : "Bạn chưa có phiên luyện tập"}
            description={status ? "Hãy thử một trạng thái khác để xem các phiên đã lưu." : "Chọn một nội dung và bắt đầu luyện tập; hành trình của bạn sẽ được lưu tại đây."}
            action={!status ? <Link href="/luyen-tap" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-coral px-4 text-sm font-bold text-white hover:bg-coral-hover"><BookOpenText className="size-4" /> Chọn nội dung</Link> : undefined}
          />
        )}
        {result && result.data.length > 0 && (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {result.data.map((session) => (
                <article key={session.id} className="flex min-h-64 flex-col rounded-3xl border border-line bg-surface p-5 shadow-sm transition-[border-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-brand-border hover:shadow-md">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${session.status === "completed" ? "bg-[#edf8f4] text-success" : "bg-guidance text-warning"}`}>
                      {session.status === "completed" ? "Đã hoàn thành" : "Đang luyện tập"}
                    </span>
                    <span className="text-xs text-ink-muted">#{session.id}</span>
                  </div>
                  <h3 className="mt-5 line-clamp-2 font-display text-2xl font-semibold leading-snug text-ink">{session.content_title_snapshot}</h3>
                  <div className="mt-5 space-y-2 text-sm text-ink-secondary">
                    <p className="flex items-center gap-2"><Clock3 className="size-4 text-brand" /> {formatDuration(session.target_duration_seconds)}</p>
                    <p>Cập nhật {formatDate(session.updated_at)}</p>
                  </div>
                  <Link href={`/lich-su/${session.id}`} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-warm">
                    Xem phiên <ArrowRight className="size-4" />
                  </Link>
                </article>
              ))}
            </div>
            <div className="mt-8">
              <Pagination page={result.meta.current_page} lastPage={result.meta.last_page} makeHref={(nextPage) => filterHref(status, nextPage)} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
