"use client";

import { ArrowLeft, CalendarDays, Lightbulb, LockKeyhole, RefreshCw, UsersRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { practiceContentApi } from "@/lib/practice-contents/practice-content-api";
import type { PracticeContent } from "@/lib/practice-contents/types";

type DetailMode = "available" | "personal";

const formatDate = (value: string) => new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "long",
}).format(new Date(value));

export function PracticeContentDetail({ contentId, mode }: { contentId: number; mode: DetailMode }) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${mode}:${contentId}:${reloadKey}`;
  const invalidContentId = !Number.isInteger(contentId) || contentId < 1;
  const [requestState, setRequestState] = useState<{
    key: string;
    content: PracticeContent | null;
    error: string | null;
  }>({ key: "", content: null, error: null });
  const backPath = mode === "available" ? "/luyen-tap" : "/noi-dung-cua-toi";
  const currentState = requestState.key === requestKey ? requestState : null;
  const content = currentState?.content ?? null;
  const error = invalidContentId ? "Nội dung luyện tập không hợp lệ." : (currentState?.error ?? null);

  useEffect(() => {
    if (invalidContentId) return;

    let active = true;
    const request = mode === "available"
      ? practiceContentApi.getAvailable(contentId)
      : practiceContentApi.getPersonal(contentId);

    request
      .then((response) => {
        if (active) setRequestState({ key: requestKey, content: response.data, error: null });
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (requestError instanceof ApiError && requestError.status === 404) {
          setRequestState({
            key: requestKey,
            content: null,
            error: "Không tìm thấy nội dung này hoặc bạn không có quyền xem.",
          });
          return;
        }
        setRequestState({
          key: requestKey,
          content: null,
          error: requestError instanceof ApiError ? requestError.message : "Không thể tải chi tiết nội dung.",
        });
      });

    return () => {
      active = false;
    };
  }, [contentId, invalidContentId, mode, requestKey]);

  if (!content && !error) return <PageSkeleton />;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href={backPath} className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
          <ArrowLeft className="size-4" /> Quay lại danh sách
        </Link>
        <Banner
          tone="error"
          title="Không thể mở nội dung"
          action={!invalidContentId ? (
            <Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((key) => key + 1)}>
              Thử lại
            </Button>
          ) : undefined}
        >
          {error}
        </Banner>
      </div>
    );
  }

  if (!content) return null;
  const shared = content.scope === "shared";

  return (
    <article className="mx-auto max-w-4xl">
      <Link href={backPath} className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-brand hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Quay lại danh sách
      </Link>

      <div className="paper-shadow mt-4 overflow-hidden rounded-[2rem] border border-line bg-surface">
        <header className="border-b border-line bg-subtle px-6 py-7 sm:px-9 sm:py-9">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${shared ? "bg-brand-soft text-brand" : "bg-butter/70 text-butter-ink"}`}>
              {shared ? <UsersRound className="size-3.5" /> : <LockKeyhole className="size-3.5" />}
              {shared ? "Nội dung dùng chung" : "Nội dung của bạn"}
            </span>
            {mode === "personal" && (
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${content.status === "available" ? "bg-[#edf8f4] text-success" : "bg-warm text-ink-muted"}`}>
                {content.status === "available" ? "Đang sử dụng" : "Đã ngừng sử dụng"}
              </span>
            )}
          </div>
          <h1 className="mt-5 text-balance font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            {content.title}
          </h1>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
            <span>Tạo bởi <strong className="text-ink-secondary">{content.creator.full_name}</strong></span>
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" /> {formatDate(content.created_at)}</span>
          </div>
        </header>

        <div className="space-y-8 px-6 py-8 sm:px-9 sm:py-10">
          <section aria-labelledby="content-description">
            <h2 id="content-description" className="font-display text-2xl font-semibold text-ink">Nội dung</h2>
            <p className="mt-3 whitespace-pre-wrap font-reading text-[1.05rem] leading-8 text-ink-secondary">{content.description}</p>
          </section>

          {content.guidance && (
            <section aria-labelledby="content-guidance" className="rounded-2xl border border-[#e7d37f] bg-butter/60 p-5 sm:p-6">
              <div className="flex items-center gap-2 text-butter-ink">
                <Lightbulb className="size-5" aria-hidden="true" />
                <h2 id="content-guidance" className="font-bold">Gợi ý triển khai</h2>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-ink-secondary">{content.guidance}</p>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
