"use client";

import { ArrowRight, BookOpenText, CalendarDays, CheckCircle2, Flame, Lightbulb, PenLine, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { practiceContentApi } from "@/lib/practice-contents/practice-content-api";
import type { PracticeContent } from "@/lib/practice-contents/types";
import { practiceSessionApi } from "@/lib/practice-sessions/practice-session-api";
import type { PracticeSession, PracticeSessionSummary } from "@/lib/practice-sessions/types";

type DashboardData = {
  completed: number;
  streak: number;
  recent: PracticeSessionSummary[];
  continuing: PracticeSession | null;
  prompts: PracticeContent[];
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));

function calculateStreak(sessions: PracticeSessionSummary[]) {
  const dates = new Set(sessions.map((session) => new Date(session.last_saved_at ?? session.updated_at).toLocaleDateString("en-CA")));
  let streak = 0;
  const day = new Date();
  while (dates.has(day.toLocaleDateString("en-CA"))) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

export function DashboardOverview() {
  const router = useRouter();
  const { user } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [startingId, setStartingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([practiceSessionApi.list(1, "completed", 1), practiceSessionApi.list(1, undefined, 50), practiceSessionApi.list(1, "in_progress", 1), practiceContentApi.listAvailable(1, 3)])
      .then(async ([completed, recent, inProgress, prompts]) => {
        const continuing = inProgress.data[0] ? (await practiceSessionApi.get(inProgress.data[0].id)).data : null;
        if (active)
          setData({
            completed: completed.meta.total,
            streak: calculateStreak(recent.data),
            recent: recent.data.slice(0, 5),
            continuing,
            prompts: prompts.data,
          });
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof ApiError ? requestError.message : "Không thể tải tổng quan lúc này.");
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const greeting = new Date().getHours() < 12 ? "Chào buổi sáng" : new Date().getHours() < 18 ? "Chào buổi chiều" : "Chào buổi tối";

  async function startPractice(contentId: number) {
    if (startingId !== null) return;
    setStartingId(contentId);
    try {
      const response = await practiceSessionApi.start({
        practice_content_id: contentId,
        target_duration_seconds: null,
      });
      router.push(`/phien-luyen-tap/${response.data.id}`);
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Không thể bắt đầu phiên luyện tập.");
      setStartingId(null);
    }
  }

  if (!data && !error)
    return (
      <div aria-label="Đang tải tổng quan" aria-busy="true" className="space-y-6">
        <Skeleton className="h-32" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );

  return (
    <section className="mx-auto max-w-7xl space-y-8">
      <header className="rounded-[2rem] border border-brand-border bg-brand-soft p-6 sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">Không gian của bạn</p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.2] text-ink sm:text-5xl">
          {greeting}, {user?.full_name ?? "bạn"}.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-secondary sm:text-base">Tiếp tục một ý đang viết dở hoặc bắt đầu với một chủ đề mới hôm nay.</p>
      </header>
      {error && (
        <Banner
          tone="error"
          title="Chưa tải được tổng quan"
          action={
            <Button
              size="sm"
              variant="secondary"
              icon={<RefreshCw className="size-4" />}
              onClick={() => {
                setError(null);
                setData(null);
                setReloadKey((value) => value + 1);
              }}
            >
              Thử lại
            </Button>
          }
        >
          {error}
        </Banner>
      )}
      {data && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-3xl border border-line bg-surface p-5">
              <CheckCircle2 className="size-6 text-success" />
              <p className="mt-5 text-3xl font-extrabold text-ink">{data.completed}</p>
              <h2 className="mt-1 text-sm font-bold text-ink-secondary">Bài đã hoàn thành</h2>
            </article>
            <article className="rounded-3xl border border-line bg-surface p-5">
              <Flame className="size-6 text-coral" />
              <p className="mt-5 text-3xl font-extrabold text-ink">{data.streak}</p>
              <h2 className="mt-1 text-sm font-bold text-ink-secondary">Ngày luyện tập liên tiếp</h2>
            </article>
            <article className="rounded-3xl border border-[#d4cbed] bg-lavender/65 p-5">
              <Lightbulb className="size-6 text-lavender-ink" />
              <h2 className="mt-5 text-sm font-bold text-ink">Khám phá góc nhìn mới</h2>
              <p className="mt-2 text-xs leading-5 text-ink-muted">Lưu một phiên bản để nhận những câu hỏi gợi mở phù hợp với bài của bạn.</p>
            </article>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-butter text-butter-ink">
                  <PenLine className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-coral">Tiếp tục luyện tập</p>
                  <h2 className="font-display text-2xl font-semibold text-ink">Ý đang viết dở gần nhất</h2>
                </div>
              </div>
              {data.continuing ? (
                <div className="mt-6">
                  <h3 className="card-title font-display text-3xl font-semibold leading-[1.25] text-ink">{data.continuing.content_title_snapshot}</h3>
                  <p className="mt-3 line-clamp-3 font-reading text-sm leading-7 text-ink-secondary">{data.continuing.argument?.body || "Bạn chưa viết nội dung cho phiên này."}</p>
                  <Link href={`/phien-luyen-tap/${data.continuing.id}`} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coral-hover">
                    Tiếp tục viết <ArrowRight className="size-4" />
                  </Link>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl bg-warm p-5">
                  <p className="font-bold text-ink">Không có bài đang viết dở.</p>
                  <p className="mt-1 text-sm text-ink-secondary">Chọn một gợi ý bên cạnh để bắt đầu.</p>
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-line bg-surface p-6">
              <div className="flex items-center gap-3">
                <BookOpenText className="size-5 text-brand" />
                <h2 className="font-display text-2xl font-semibold text-ink">Gợi ý cho hôm nay</h2>
              </div>
              <div className="mt-5 space-y-3">
                {data.prompts.map((prompt) => (
                  <article key={prompt.id} className="rounded-2xl border border-line bg-canvas p-4">
                    <h3 className="card-title font-bold leading-[1.3] text-ink">{prompt.title}</h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-ink-secondary">{prompt.description}</p>
                    <Button
                      className="mt-3"
                      size="sm"
                      variant="secondary"
                      loading={startingId === prompt.id}
                      disabled={startingId !== null && startingId !== prompt.id}
                      onClick={() => {
                        void startPractice(prompt.id);
                      }}
                    >
                      Bắt đầu với chủ đề này
                    </Button>
                  </article>
                ))}
                {data.prompts.length === 0 && <p className="rounded-2xl bg-warm p-4 text-sm text-ink-secondary">Chưa có chủ đề dùng chung đang hoạt động.</p>}
              </div>
            </section>
          </div>

          <section className="rounded-3xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">Gần đây</p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-ink">Hoạt động luyện tập</h2>
              </div>
              <Link href="/lich-su" className="text-sm font-bold text-brand hover:underline">
                Xem toàn bộ lịch sử
              </Link>
            </div>
            <div className="mt-5 divide-y divide-line">
              {data.recent.map((session) => (
                <Link key={session.id} href={`/lich-su/${session.id}`} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warm">
                    <CalendarDays className="size-4 text-brand" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="card-title block truncate font-bold text-ink">{session.content_title_snapshot}</span>
                    <span className="mt-1 block text-xs text-ink-muted">Cập nhật {formatDate(session.last_saved_at ?? session.updated_at)}</span>
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${session.status === "completed" ? "bg-[#edf8f4] text-success" : "bg-butter/60 text-butter-ink"}`}>{session.status === "completed" ? "Đã hoàn thành" : "Bản nháp"}</span>
                </Link>
              ))}
              {data.recent.length === 0 && <p className="py-5 text-sm text-ink-secondary">Hoạt động đầu tiên của bạn sẽ xuất hiện tại đây.</p>}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
