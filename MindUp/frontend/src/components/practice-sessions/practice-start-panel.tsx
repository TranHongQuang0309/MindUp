"use client";

import { ArrowLeft, Clock3, Dices, Lightbulb, ListTree, Play, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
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

function safeError(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export function PracticeStartPanel({ initialContentId }: { initialContentId: number }) {
  const router = useRouter();
  const [content, setContent] = useState<PracticeContent | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [duration, setDuration] = useState<StartPracticeSessionInput["target_duration_seconds"]>(null);
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const [randomBusy, setRandomBusy] = useState(false);
  const [startBusy, setStartBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const invalidId = !Number.isInteger(initialContentId) || initialContentId < 1;
  const error = invalidId ? "Nội dung luyện tập không hợp lệ." : loadError;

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
                {guidanceOpen && <div className="mt-3 rounded-2xl border border-[#e7d37f] bg-butter/60 p-5 text-sm leading-7 text-ink-secondary">{content.guidance}</div>}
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
