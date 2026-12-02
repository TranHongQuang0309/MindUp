"use client";

import { ArrowLeft, Clock3, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { practiceSessionApi } from "@/lib/practice-sessions/practice-session-api";
import type { PracticeSession } from "@/lib/practice-sessions/types";

export function PracticeSessionWorkspace({ sessionId }: { sessionId: number }) {
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const invalidId = !Number.isInteger(sessionId) || sessionId < 1;
  const displayError = invalidId ? "Phiên luyện tập không hợp lệ." : error;

  useEffect(() => {
    if (invalidId) return;
    let active = true;
    practiceSessionApi.get(sessionId).then((response) => {
      if (active) {
        setSession(response.data);
        setError(null);
      }
    }).catch((requestError: unknown) => {
      if (!active) return;
      setError(requestError instanceof ApiError && requestError.status === 404
        ? "Không tìm thấy phiên luyện tập hoặc bạn không có quyền truy cập."
        : requestError instanceof ApiError ? requestError.message : "Không thể tải phiên luyện tập.");
    });
    return () => { active = false; };
  }, [invalidId, reloadKey, sessionId]);

  if (!session && !displayError) return <PageSkeleton />;
  if (displayError) return <Banner tone="error" title="Không thể mở phiên" action={!invalidId ? <Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button> : undefined}>{displayError}</Banner>;
  if (!session) return null;

  return (
    <section className="mx-auto max-w-5xl">
      <Link href="/luyen-tap" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-brand hover:underline"><ArrowLeft className="size-4" /> Danh sách nội dung</Link>
      <div className="paper-shadow mt-4 rounded-[2rem] border border-line bg-surface p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">Phiên đang thực hiện</span>
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted"><Clock3 className="size-4" />{session.target_duration_seconds ? `${session.target_duration_seconds / 60} phút` : "Không giới hạn"}</span>
        </div>
        <h1 className="mt-5 font-display text-4xl font-semibold text-ink">{session.content_title_snapshot}</h1>
        <p className="mt-4 whitespace-pre-wrap font-reading text-[1.05rem] leading-8 text-ink-secondary">{session.content_description_snapshot}</p>
        <Banner tone="info" title="Phiên đã được tạo">
          Trình soạn bài, ghi âm và công cụ gợi mở sẽ được tích hợp ở giai đoạn giao diện luyện tập tiếp theo.
        </Banner>
      </div>
    </section>
  );
}
