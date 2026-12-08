"use client";

import { ArrowLeft, Clock3, Dices, Lightbulb, ListTree, Play, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { LinkedText } from "@/components/ui/linked-text";
import { PageSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { practiceContentApi } from "@/lib/practice-contents/practice-content-api";
import type { PracticeContent } from "@/lib/practice-contents/types";
import { practiceSessionApi } from "@/lib/practice-sessions/practice-session-api";
import type { StartPracticeSessionInput } from "@/lib/practice-sessions/types";

const durations: Array<{ value: StartPracticeSessionInput["target_duration_seconds"]; label: string; detail: string }> = [
  { value: null, label: "Không giới hạn", detail: "Luyện tập theo nhịp của bạn" },
  { value: 300, label: "5 phút", detail: "Một ý chính ngắn gọn" },
  { value: 600, label: "10 phút", detail: "Đủ thời gian phát triển lập luận" },
  { value: 900, label: "15 phút", detail: "Đào sâu nhiều góc nhìn" },
];

const preparationDurations = [0, 300, 600, 900, 1800] as const;

const formatCountdown = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

function safeError(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function PracticeStartPanel({ initialContentId }: { initialContentId: number }) {
  const router = useRouter();
  const [content, setContent] = useState<PracticeContent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [duration, setDuration] = useState<StartPracticeSessionInput["target_duration_seconds"]>(null);
  const [preparationDuration, setPreparationDuration] = useState<number>(0);
  const [preparationEndsAt, setPreparationEndsAt] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem(`mindup:preparation:${initialContentId}`);
    const endsAt = saved ? Number(saved) : null;
    return endsAt && endsAt > Date.now() ? endsAt : null;
  });
  const [now, setNow] = useState(() => Date.now());
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const [randomBusy, setRandomBusy] = useState(false);
  const [startBusy, setStartBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const invalidId = !Number.isInteger(initialContentId) || initialContentId < 1;
  const error = invalidId ? "Nội dung luyện tập không hợp lệ." : loadError;
  const preparationRemaining = preparationEndsAt
    ? Math.max(0, Math.ceil((preparationEndsAt - now) / 1000))
    : 0;

  useEffect(() => {
    if (invalidId) return;

    let active = true;
    practiceContentApi.getAvailable(initialContentId)
      .then((response) => {
        if (active) {
          setContent(response.data);
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof ApiError && error.status === 404
          ? "Nội dung không tồn tại hoặc hiện không còn khả dụng."
          : safeError(error, "Không thể tải nội dung luyện tập."));
      });

    return () => { active = false; };
  }, [initialContentId, invalidId, reloadKey]);

  useEffect(() => {
    if (!preparationEndsAt) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [preparationEndsAt]);

  function startPreparation() {
    if (preparationDuration === 0) return;
    const endsAt = Date.now() + preparationDuration * 1000;
    window.localStorage.setItem(`mindup:preparation:${initialContentId}`, String(endsAt));
    setNow(Date.now());
    setPreparationEndsAt(endsAt);
  }

  async function chooseRandom() {
    setRandomBusy(true);
    setActionError(null);
    try {
      const response = await practiceContentApi.random(content?.topics?.map((topic) => topic.id) ?? []);
      setGuidanceOpen(false);
      setContent(response.data);
      router.replace(`/luyen-tap/${response.data.id}`);
    } catch (error) {
      setActionError(error instanceof ApiError && error.status === 404
        ? "Hiện chưa có nội dung khả dụng để chọn ngẫu nhiên."
        : safeError(error, "Không thể chọn nội dung ngẫu nhiên."));
    } finally {
      setRandomBusy(false);
    }
  }

  async function startSession() {
    if (!content || startBusy) return;
    setStartBusy(true);
    setActionError(null);
    try {
      const response = await practiceSessionApi.start({
        practice_content_id: content.id,
        target_duration_seconds: duration,
      });
      window.localStorage.removeItem(`mindup:preparation:${initialContentId}`);
      router.push(`/phien-luyen-tap/${response.data.id}`);
    } catch (error) {
      setActionError(error instanceof ApiError && error.status === 404
        ? "Nội dung vừa được ngừng cung cấp. Hãy chọn một nội dung khác để bắt đầu."
        : safeError(error, "Không thể bắt đầu phiên luyện tập."));
    } finally {
      setStartBusy(false);
    }
  }

  if (!content && !error) return <PageSkeleton />;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href="/luyen-tap" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-brand hover:underline">
          <ArrowLeft className="size-4" /> Quay lại danh sách
        </Link>
        <Banner tone="error" title="Không thể mở nội dung" action={!invalidId ? (
          <Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button>
        ) : undefined}>{error}</Banner>
      </div>
    );
  }

  if (!content) return null;

  return (
    <section className="mx-auto max-w-5xl">
      <Link href="/luyen-tap" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-brand hover:underline">
        <ArrowLeft className="size-4" /> Chọn nội dung khác
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="paper-shadow overflow-hidden rounded-[2rem] border border-line bg-surface">
          <header className="border-b border-line bg-subtle px-6 py-7 sm:px-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">Nội dung đã chọn</p>
            <h1 className="mt-3 text-balance font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">{content.title}</h1>
            <p className="mt-4 text-sm text-ink-muted">Tạo bởi <strong className="text-ink-secondary">{content.creator.full_name}</strong></p>
            {(content.topics?.length ?? 0) > 0 && <div className="mt-4 flex flex-wrap gap-2">{content.topics?.map((topic) => <span key={topic.id} className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand">{topic.name}</span>)}</div>}
          </header>
          <div className="px-6 py-8 sm:px-9">
            <p className="whitespace-pre-wrap font-reading text-[1.05rem] leading-8 text-ink-secondary">{content.description}</p>
            {content.guidance && (
              <div className="mt-7">
                <Button variant="secondary" icon={<Lightbulb className="size-4" />} aria-expanded={guidanceOpen} onClick={() => setGuidanceOpen((open) => !open)}>
                  {guidanceOpen ? "Ẩn gợi ý" : "Xem gợi ý"}
                </Button>
                {guidanceOpen && <LinkedText className="mt-3 rounded-2xl border border-[#e7d37f] bg-butter/60 p-5 text-sm leading-7 text-ink-secondary">{content.guidance}</LinkedText>}
              </div>
            )}
            {content.argument_structure && (
              <section className="mt-7 rounded-2xl border border-[#d7cff3] bg-lavender/55 p-5" aria-labelledby="argument-structure-title">
                <div className="flex items-center gap-2 text-lavender-ink"><ListTree className="size-5" /><h2 id="argument-structure-title" className="font-bold">{content.argument_structure.name}</h2></div>
                {content.argument_structure.description && <p className="mt-2 text-sm leading-6 text-ink-secondary">{content.argument_structure.description}</p>}
                <ol className="mt-4 space-y-3">{content.argument_structure.steps.map((step) => <li key={step.id} className="grid grid-cols-[2rem_1fr] gap-2"><span className="flex size-7 items-center justify-center rounded-full bg-white text-xs font-extrabold text-lavender-ink">{step.position}</span><div><p className="text-sm font-bold text-ink">{step.title}</p><p className="mt-1 text-xs leading-5 text-ink-muted">{step.prompt}</p></div></li>)}</ol>
              </section>
            )}
          </div>
        </article>

        <aside className="h-fit rounded-3xl border border-line bg-surface p-5 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-center gap-2 text-brand"><Clock3 className="size-5" /><h2 className="font-bold">Thời gian tìm hiểu</h2></div>
          <p className="mt-2 text-sm leading-6 text-ink-muted">Dành một khoảng ngắn để đọc đề, xem gợi ý và sắp xếp ý tưởng.</p>
          <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Chọn thời gian tìm hiểu">
            {preparationDurations.map((seconds) => <button key={seconds} type="button" disabled={preparationEndsAt !== null && preparationRemaining > 0} onClick={() => setPreparationDuration(seconds)} className={`min-h-10 rounded-xl border px-2 text-xs font-bold ${preparationDuration === seconds ? "border-brand bg-brand-soft text-brand" : "border-line text-ink-secondary"}`}>{seconds === 0 ? "Bỏ qua" : `${seconds / 60} phút`}</button>)}
          </div>
          {preparationEndsAt && preparationRemaining > 0 ? (
            <div className="mt-3 rounded-2xl bg-ink px-4 py-3 text-center text-white"><p className="text-xs font-semibold text-white/65">Thời gian còn lại</p><p className="mt-1 font-display text-3xl font-semibold tabular-nums">{formatCountdown(preparationRemaining)}</p></div>
          ) : preparationEndsAt ? (
            <div className="mt-3 rounded-2xl bg-brand-soft px-4 py-3 text-sm font-bold text-brand">Bạn đã sẵn sàng bắt đầu luyện tập.</div>
          ) : preparationDuration > 0 ? (
            <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={startPreparation}>Bắt đầu tìm hiểu</Button>
          ) : null}

          <div className="my-5 border-t border-line" />
          <div className="flex items-center gap-2 text-brand"><Clock3 className="size-5" /><h2 className="font-bold">Thời gian mục tiêu</h2></div>
          <p className="mt-2 text-sm leading-6 text-ink-muted">Chọn nhịp luyện tập phù hợp. Đây không phải thời hạn bắt buộc.</p>
          <fieldset className="mt-4 space-y-2">
            <legend className="sr-only">Chọn thời gian mục tiêu</legend>
            {durations.map((option) => (
              <label key={String(option.value)} className={`flex cursor-pointer gap-3 rounded-2xl border p-3 transition-colors ${duration === option.value ? "border-brand bg-brand-soft" : "border-line hover:border-brand-border"}`}>
                <input type="radio" name="duration" className="mt-1 accent-brand" checked={duration === option.value} onChange={() => setDuration(option.value)} />
                <span><span className="block text-sm font-bold text-ink">{option.label}</span><span className="block text-xs leading-5 text-ink-muted">{option.detail}</span></span>
              </label>
            ))}
          </fieldset>

          {actionError && <div className="mt-4"><Banner tone="error">{actionError}</Banner></div>}

          <div className="mt-5 grid gap-2">
            <Button variant="primary" size="lg" loading={startBusy} icon={<Play className="size-4" />} onClick={() => { void startSession(); }}>
              Bắt đầu luyện tập
            </Button>
            <Button variant="ghost" loading={randomBusy} icon={<Dices className="size-4" />} onClick={() => { void chooseRandom(); }}>
              {(content.topics?.length ?? 0) > 0 ? "Chọn ngẫu nhiên cùng chủ đề" : "Chọn ngẫu nhiên nội dung khác"}
            </Button>
          </div>
          <p className="mt-4 text-center text-xs leading-5 text-ink-muted">Phiên mới chỉ được tạo khi bạn nhấn “Bắt đầu luyện tập”.</p>
        </aside>
      </div>
    </section>
  );
}
