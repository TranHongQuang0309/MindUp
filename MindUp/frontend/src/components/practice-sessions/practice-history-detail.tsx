"use client";

import { ArrowLeft, BookOpenText, Clock3, Headphones, Lightbulb, Link2, PencilLine, RefreshCw, StickyNote, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArgumentVersionsPanel } from "@/components/practice-sessions/argument-versions-panel";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { LinkedText } from "@/components/ui/linked-text";
import { PageSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api/client";
import { audioRecordingApi } from "@/lib/practice-sessions/audio-recording-api";
import { practiceSessionApi } from "@/lib/practice-sessions/practice-session-api";
import type { PracticeSession } from "@/lib/practice-sessions/types";
import { ArgumentStructureGuide } from "./argument-structure-guide";

const formatDate = (value: string | null) => value
  ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
  : "Chưa có";

const formatDuration = (seconds: number | null) => seconds ? `${Math.round(seconds / 60)} phút` : "Không giới hạn";

export function PracticeHistoryDetail({ sessionId }: { sessionId: number }) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    practiceSessionApi.get(sessionId)
      .then((response) => {
        if (!active) return;
        setSession(response.data);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(requestError instanceof ApiError && requestError.status === 404
          ? "Không tìm thấy phiên luyện tập này."
          : requestError instanceof ApiError ? requestError.message : "Không thể tải phiên luyện tập.");
      });
    return () => { active = false; };
  }, [reloadKey, sessionId]);

  async function removeSession() {
    if (!session) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await practiceSessionApi.remove(session.id, session.revision);
      pushToast("Đã xóa phiên luyện tập.");
      router.push("/lich-su");
      router.refresh();
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) {
        setDeleteError("Phiên vừa được cập nhật ở nơi khác. Dữ liệu mới nhất đã được tải lại; hãy kiểm tra trước khi xóa.");
        try {
          const latest = await practiceSessionApi.get(sessionId);
          setSession(latest.data);
        } catch {
          setDeleteError("Phiên vừa được cập nhật nhưng chưa thể tải dữ liệu mới nhất. Hãy đóng hộp thoại và tải lại trang.");
        }
      } else {
        setDeleteError(requestError instanceof ApiError ? requestError.message : "Không thể xóa phiên luyện tập.");
      }
    } finally {
      setDeleting(false);
    }
  }

  if (!session && !error) return <PageSkeleton />;
  if (!session) {
    return (
      <div className="space-y-5">
        <Link href="/lich-su" className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-brand-hover"><ArrowLeft className="size-4" /> Trở về lịch sử</Link>
        <Banner tone="error" title="Không thể mở phiên" action={<Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button>}>{error}</Banner>
      </div>
    );
  }

  const recordingId = session.argument?.current_recording_id;

  return (
    <section>
      <Link href="/lich-su" className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-brand-hover"><ArrowLeft className="size-4" /> Trở về lịch sử</Link>
      <div className="mt-5 flex flex-col gap-5 border-b border-line pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${session.status === "completed" ? "bg-[#edf8f4] text-success" : "bg-guidance text-warning"}`}>{session.status === "completed" ? "Đã hoàn thành" : "Đang luyện tập"}</span>
            <span className="text-xs text-ink-muted">Phiên #{session.id}</span>
          </div>
          <h1 className="mt-4 text-balance font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">{session.content_title_snapshot}</h1>
          <p className="mt-4 text-base leading-7 text-ink-secondary">{session.content_description_snapshot}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/phien-luyen-tap/${session.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-coral px-4 text-sm font-bold text-white shadow-sm hover:bg-coral-hover"><PencilLine className="size-4" /> {session.status === "completed" ? "Tiếp tục chỉnh sửa" : "Tiếp tục luyện tập"}</Link>
          <Button variant="secondary" icon={<Trash2 className="size-4" />} onClick={() => { setDeleteError(null); setDeleteOpen(true); }}>Xóa phiên</Button>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-4"><p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Bắt đầu</p><p className="mt-2 text-sm font-semibold text-ink">{formatDate(session.started_at)}</p></div>
        <div className="rounded-2xl border border-line bg-surface p-4"><p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Thời lượng</p><p className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink"><Clock3 className="size-4 text-brand" /> {formatDuration(session.target_duration_seconds)}</p></div>
        <div className="rounded-2xl border border-line bg-surface p-4"><p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Lưu gần nhất</p><p className="mt-2 text-sm font-semibold text-ink">{formatDate(session.last_saved_at)}</p></div>
        <div className="rounded-2xl border border-line bg-surface p-4"><p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Hoàn thành</p><p className="mt-2 text-sm font-semibold text-ink">{formatDate(session.completed_at)}</p></div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.7fr)]">
        <div className="space-y-6">
          <article className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-3"><BookOpenText className="size-5 text-brand" /><h2 className="font-display text-2xl font-semibold text-ink">Bài viết hiện tại</h2></div>
            {session.argument?.body ? <p className="mt-5 whitespace-pre-wrap font-reading text-[1.05rem] leading-8 text-ink-secondary">{session.argument.body}</p> : <p className="mt-5 text-sm italic text-ink-muted">Phiên này chưa có nội dung viết.</p>}
          </article>

          <article className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
            <div className="flex items-center gap-3"><Headphones className="size-5 text-brand" /><h2 className="font-display text-2xl font-semibold text-ink">Bản ghi đang dùng</h2></div>
            {recordingId ? <audio controls preload="metadata" src={audioRecordingApi.fileUrl(session.id, recordingId)} className="mt-5 w-full" /> : <p className="mt-5 text-sm italic text-ink-muted">Phiên này chưa chọn bản ghi âm.</p>}
          </article>
        </div>

        <aside className="space-y-6">
          {session.content_guidance_snapshot && <div className="rounded-3xl border border-[#e4cf86] bg-guidance p-5"><div className="flex items-center gap-2 font-bold text-ink"><Lightbulb className="size-5 text-warning" /> Gợi ý từ nội dung</div><LinkedText className="mt-3 text-sm leading-6 text-ink-secondary">{session.content_guidance_snapshot}</LinkedText></div>}
          <ArgumentStructureGuide structure={session.argument_structure_snapshot} />
          <div className="rounded-3xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2"><StickyNote className="size-5 text-brand" /><h2 className="font-display text-xl font-semibold text-ink">Ghi chú</h2></div>
            {session.notes?.length ? <ul className="mt-4 space-y-3">{session.notes.map((note) => <li key={note.id} className="rounded-xl bg-warm p-3 text-sm leading-6 text-ink-secondary">{note.body}</li>)}</ul> : <p className="mt-3 text-sm text-ink-muted">Chưa có ghi chú.</p>}
          </div>
          <div className="rounded-3xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2"><Link2 className="size-5 text-brand" /><h2 className="font-display text-xl font-semibold text-ink">Nguồn tham khảo</h2></div>
            {session.reference_sources?.length ? <ul className="mt-4 space-y-3">{session.reference_sources.map((source) => <li key={source.id} className="rounded-xl border border-line p-3"><p className="text-sm font-bold text-ink">{source.source_name}</p>{source.citation && <p className="mt-1 text-sm leading-5 text-ink-secondary">{source.citation}</p>}{source.url && <a href={source.url} target="_blank" rel="noreferrer" className="mt-2 inline-block break-all text-xs font-bold text-brand hover:underline">Mở liên kết</a>}</li>)}</ul> : <p className="mt-3 text-sm text-ink-muted">Chưa có nguồn tham khảo.</p>}
          </div>
        </aside>
      </div>

      <div className="mt-10 border-t border-line pt-8">
        <div className="mb-5"><h2 className="font-display text-3xl font-semibold text-ink">Các phiên bản đã lưu</h2><p className="mt-2 text-sm leading-6 text-ink-secondary">Chọn một phiên bản để xem lại nội dung và bản ghi được tham chiếu tại thời điểm đó.</p></div>
        <ArgumentVersionsPanel
          sessionId={session.id}
          currentRecordingId={session.argument?.current_recording_id ?? null}
        />
      </div>

      <Dialog open={deleteOpen} title="Xóa phiên luyện tập?" description="Bài viết, phiên bản, bản ghi, ghi chú và nguồn tham khảo thuộc phiên này sẽ bị xóa. Thao tác này không thể hoàn tác." confirmLabel="Xóa phiên" destructive busy={deleting} onClose={() => { if (!deleting) setDeleteOpen(false); }} onConfirm={() => { void removeSession(); }}>
        {deleteError && <Banner tone="error">{deleteError}</Banner>}
      </Dialog>
    </section>
  );
}
