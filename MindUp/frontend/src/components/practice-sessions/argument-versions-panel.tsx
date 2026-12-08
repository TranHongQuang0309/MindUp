"use client";

import { FileClock, RefreshCw, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { argumentVersionApi } from "@/lib/practice-sessions/argument-version-api";
import { audioRecordingApi } from "@/lib/practice-sessions/audio-recording-api";
import type { ArgumentVersion } from "@/lib/practice-sessions/types";
import type { PaginatedResponse } from "@/lib/practice-contents/types";

const formatDate = (value: string) => new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export function ArgumentVersionsPanel({ sessionId, currentRecordingId, refreshKey = 0 }: { sessionId: number; currentRecordingId: number | null; refreshKey?: number }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<PaginatedResponse<ArgumentVersion> | null>(null);
  const [selected, setSelected] = useState<ArgumentVersion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    argumentVersionApi.list(sessionId, page).then((response) => {
      if (!active) return;
      setResult(response);
      setSelected(response.data[0] ?? null);
      setError(null);
    }).catch((requestError: unknown) => {
      if (active) setError(requestError instanceof ApiError ? requestError.message : "Không thể tải các phiên bản.");
    });
    return () => { active = false; };
  }, [page, refreshKey, retry, sessionId]);

  if (!result && !error) return <PageSkeleton />;
  if (error) return <Banner tone="error" action={<Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setRetry((value) => value + 1)}>Thử lại</Button>}>{error}</Banner>;
  if (!result || result.data.length === 0) return <EmptyState icon={<FileClock className="size-5" />} title="Chưa có phiên bản nào" description="Phiên bản đầu tiên sẽ xuất hiện sau khi bạn lưu bài viết hoặc chọn một bản ghi." />;

  return (
    <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="space-y-2">
        {result.data.map((version) => (
          <button key={version.id} type="button" onClick={() => setSelected(version)} className={`w-full rounded-2xl border p-4 text-left transition-colors ${selected?.id === version.id ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-brand-border"}`}>
            <span className="font-bold text-ink">Bản {version.version_number}</span>
            <span className="mt-1 block text-xs text-ink-muted">{formatDate(version.created_at)}</span>
            {version.audio_recording_id && <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand"><Volume2 className="size-3.5" /> Có bản ghi</span>}
          </button>
        ))}
        {result.meta.last_page > 1 && (
          <div className="flex items-center justify-between gap-2 pt-3">
            <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Trước</Button>
            <span className="text-xs text-ink-muted">{page} / {result.meta.last_page}</span>
            <Button variant="secondary" size="sm" disabled={page === result.meta.last_page} onClick={() => setPage((value) => value + 1)}>Sau</Button>
          </div>
        )}
      </div>
      {selected && (
        <article className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-3xl font-semibold text-ink">Bản {selected.version_number}</h2><span className="text-xs text-ink-muted">{formatDate(selected.created_at)}</span></div>
          {selected.body_snapshot ? <p className="mt-5 whitespace-pre-wrap font-reading text-[1.05rem] leading-8 text-ink-secondary">{selected.body_snapshot}</p> : <p className="mt-5 text-sm italic text-ink-muted">Phiên bản này chỉ có bản ghi âm.</p>}
          {selected.audio_recording_id && (
            <div className="mt-5 rounded-2xl border border-brand-border bg-brand-soft p-4">
              <p className="text-sm font-bold text-ink">Bản ghi {selected.audio_recording_id} của Bản {selected.version_number}</p>
              <p className="mt-1 text-xs leading-5 text-ink-secondary">
                {selected.audio_recording_id === currentRecordingId
                  ? "Bản ghi này cũng đang được dùng trong bài hiện tại."
                  : "Đây là bản ghi lịch sử. Việc thay đổi bản ghi hiện tại không ảnh hưởng đến phiên bản này."}
              </p>
              <audio aria-label={`Phát bản ghi ${selected.audio_recording_id} của Bản ${selected.version_number}`} controls preload="metadata" src={audioRecordingApi.fileUrl(sessionId, selected.audio_recording_id)} className="mt-3 w-full" />
            </div>
          )}
        </article>
      )}
    </div>
  );
}
