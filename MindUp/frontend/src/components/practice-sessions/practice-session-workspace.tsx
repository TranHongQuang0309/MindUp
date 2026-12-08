"use client";

import { ArrowLeft, Check, ChevronDown, Clock3, FileClock, Library, Mic, PenLine, RefreshCw, Save, Sparkles, StickyNote, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { NavigationGuardLink, useNavigationGuard } from "@/components/navigation-guard";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { LinkedText } from "@/components/ui/linked-text";
import { PageSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api/client";
import { ArgumentVersionsPanel } from "./argument-versions-panel";
import { AiQuestionsPanel } from "./ai-questions-panel";
import { PracticeAudioPanel } from "./practice-audio-panel";
import { ReferenceSourcesPanel } from "./reference-sources-panel";
import { SessionNotesPanel } from "./session-notes-panel";
import { practiceSessionApi } from "@/lib/practice-sessions/practice-session-api";
import type { PracticeSession } from "@/lib/practice-sessions/types";
import { ArgumentStructureGuide } from "./argument-structure-guide";

const formatClock = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const rest = safe % 60;
  return hours > 0
    ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
};

const sessionBody = (session: PracticeSession) => session.argument?.body ?? "";

export function PracticeSessionWorkspace({ sessionId }: { sessionId: number }) {
  const { pushToast } = useToast();
  const { setGuard } = useNavigationGuard();
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [draft, setDraft] = useState("");
  const [savedBody, setSavedBody] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  const [now, setNow] = useState(() => Date.now());
  const [latestSession, setLatestSession] = useState<PracticeSession | null>(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [view, setView] = useState<"write" | "audio" | "notes" | "sources" | "versions" | "questions">("write");
  const [versionsKey, setVersionsKey] = useState(0);
  const [pinnedQuestion, setPinnedQuestion] = useState<string | null>(null);
  const invalidId = !Number.isInteger(sessionId) || sessionId < 1;
  const displayError = invalidId ? "Phiên luyện tập không hợp lệ." : loadError;
  const dirty = session !== null && draft !== savedBody;

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    setGuard({ active: dirty || session?.status === "in_progress", hasUnsavedChanges: dirty });
    return () => setGuard({ active: false, hasUnsavedChanges: false });
  }, [dirty, session?.status, setGuard]);

  useEffect(() => {
    if (invalidId) return;
    let active = true;
    practiceSessionApi.get(sessionId).then((response) => {
      if (!active) return;
      const body = sessionBody(response.data);
      setSession(response.data);
      setDraft(body);
      setSavedBody(body);
      setLoadError(null);
    }).catch((requestError: unknown) => {
      if (!active) return;
      setLoadError(requestError instanceof ApiError && requestError.status === 404
        ? "Không tìm thấy phiên luyện tập hoặc bạn không có quyền truy cập."
        : requestError instanceof ApiError ? requestError.message : "Không thể tải phiên luyện tập.");
    });
    return () => { active = false; };
  }, [invalidId, reloadKey, sessionId]);

  const handleConflict = useCallback(async () => {
    try {
      const response = await practiceSessionApi.get(sessionId);
      setLatestSession(response.data);
      setConflictOpen(true);
    } catch {
      setActionError("Phiên đã thay đổi ở nơi khác. Hãy tải lại trang trước khi tiếp tục.");
    }
  }, [sessionId]);

  const saveDraft = useCallback(async () => {
    if (!session || saving || !dirty) return;
    if (!online) {
      setActionError("Bạn đang offline. Bài vẫn được giữ trên màn hình; hãy lưu lại khi có mạng.");
      return;
    }
    const bodyToSave = draft;
    setSaving(true);
    setActionError(null);
    setFieldError(null);
    try {
      const response = await practiceSessionApi.save(session.id, {
        revision: session.revision,
        body: bodyToSave.trim() === "" ? null : bodyToSave,
      });
      setSession(response.data);
      setSavedBody(bodyToSave);
      setVersionsKey((value) => value + 1);
      pushToast("Bài của bạn đã được lưu.");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) {
        await handleConflict();
      } else if (requestError instanceof ApiError && requestError.status === 422) {
        setFieldError(requestError.errors.body?.[0] ?? requestError.message);
      } else {
        setActionError(requestError instanceof ApiError ? requestError.message : "Không thể lưu bài lúc này.");
      }
    } finally {
      setSaving(false);
    }
  }, [dirty, draft, handleConflict, online, pushToast, saving, session]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveDraft();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [saveDraft]);

  async function completeSession() {
    if (!session || completing) return;
    if (dirty) {
      setActionError("Hãy lưu những thay đổi hiện tại trước khi hoàn thành.");
      return;
    }
    setCompleting(true);
    setActionError(null);
    try {
      const response = await practiceSessionApi.complete(session.id, session.revision);
      setSession(response.data);
      pushToast("Bạn đã hoàn thành phiên luyện tập.");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) await handleConflict();
      else setActionError(requestError instanceof ApiError ? requestError.message : "Không thể hoàn thành phiên lúc này.");
    } finally {
      setCompleting(false);
    }
  }

  const timing = useMemo(() => {
    if (!session) return null;
    const elapsed = Math.max(0, Math.floor((now - new Date(session.started_at).getTime()) / 1000));
    if (!session.target_duration_seconds) return { value: formatClock(elapsed), label: "đã luyện tập", progress: null };
    const remaining = Math.max(0, session.target_duration_seconds - elapsed);
    return {
      value: formatClock(remaining),
      label: remaining > 0 ? "còn lại" : "đã hết thời gian gợi ý",
      progress: Math.min(100, (elapsed / session.target_duration_seconds) * 100),
    };
  }, [now, session]);

  if (!session && !displayError) return <PageSkeleton />;
  if (displayError) return <Banner tone="error" title="Không thể mở phiên" action={!invalidId ? <Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button> : undefined}>{displayError}</Banner>;
  if (!session || !timing) return null;

  const completed = session.status === "completed";
  const saveState = !online ? "Đang offline" : saving ? "Đang lưu…" : dirty ? "Có thay đổi chưa lưu" : "Đã lưu";
  const views = [
    { id: "write" as const, label: "Viết", icon: PenLine },
    { id: "audio" as const, label: "Ghi âm", icon: Mic },
    { id: "notes" as const, label: "Ghi chú", icon: StickyNote },
    { id: "sources" as const, label: "Tài liệu", icon: Library },
    { id: "versions" as const, label: "Các phiên bản", icon: FileClock },
    { id: "questions" as const, label: "Gợi mở", icon: Sparkles },
  ];

  return (
    <section className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <NavigationGuardLink href="/lich-su" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-brand hover:underline"><ArrowLeft className="size-4" /> Lịch sử luyện tập</NavigationGuardLink>
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2 shadow-sm">
          <Clock3 className="size-5 text-brand" aria-hidden="true" />
          <div><p className="text-xl font-bold tabular-nums text-ink">{timing.value}</p><p className="text-[0.7rem] text-ink-muted">{timing.label}</p></div>
        </div>
      </div>

      {timing.progress !== null && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-warm"><div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${timing.progress}%` }} /></div>}

      {completed && <div className="mt-5"><Banner tone="success" title="Phiên này đã hoàn thành">Bạn vẫn có thể chỉnh sửa và lưu bài khi muốn phát triển thêm góc nhìn.</Banner></div>}
      {!online && <div className="mt-5"><Banner tone="warning">Kết nối mạng đang gián đoạn. Nội dung bạn đang soạn vẫn được giữ trên màn hình.</Banner></div>}
      {actionError && <div className="mt-5"><Banner tone="error">{actionError}</Banner></div>}

      <nav aria-label="Cách luyện tập" className="mt-5 flex gap-2 overflow-x-auto rounded-2xl border border-line bg-surface p-2 shadow-sm">
        {views.map((item) => {
          const Icon = item.icon;
          return <button key={item.id} type="button" aria-current={view === item.id ? "page" : undefined} onClick={() => setView(item.id)} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors ${view === item.id ? "bg-brand text-white" : "text-ink-secondary hover:bg-warm hover:text-ink"}`}><Icon className="size-4" />{item.label}</button>;
        })}
      </nav>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(19rem,0.72fr)_minmax(0,1.55fr)]">
        <aside className="h-fit rounded-3xl border border-line bg-surface p-5 shadow-sm xl:sticky xl:top-24">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand">Góc nhìn hôm nay</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-[1.25] text-ink">{session.content_title_snapshot}</h1>
          <p className="mt-4 whitespace-pre-wrap font-reading text-base leading-7 text-ink-secondary">{session.content_description_snapshot}</p>
          {session.content_guidance_snapshot && (
            <details className="mt-5 rounded-2xl border border-[#e7d37f] bg-butter/55 p-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-butter-ink">Một vài gợi ý <ChevronDown className="size-4" /></summary>
              <LinkedText className="mt-3 text-sm leading-6 text-ink-secondary">{session.content_guidance_snapshot}</LinkedText>
            </details>
          )}
          {session.argument_structure_snapshot && <div className="mt-5"><ArgumentStructureGuide structure={session.argument_structure_snapshot} compact /></div>}
        </aside>

        {view === "write" && <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="font-display text-3xl font-semibold text-ink">Bài của bạn</h2><p className={`mt-1 text-xs font-semibold ${dirty ? "text-coral" : "text-ink-muted"}`}>{saveState}</p></div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={<Save className="size-4" />} loading={saving} disabled={!dirty || !online} onClick={() => { void saveDraft(); }}>Lưu bài</Button>
              {!completed && <Button variant="brand" icon={<Check className="size-4" />} loading={completing} onClick={() => { void completeSession(); }}>Hoàn thành</Button>}
            </div>
          </div>

          {pinnedQuestion && <div className="mt-5 rounded-2xl border border-[#cfc5ed] bg-lavender/70 p-4" role="status"><div className="flex items-start gap-3"><Sparkles className="mt-0.5 size-5 shrink-0 text-lavender-ink" aria-hidden="true" /><div className="min-w-0 flex-1"><p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender-ink">Hướng bạn đang khám phá</p><p className="mt-2 font-reading text-base leading-7 text-ink">{pinnedQuestion}</p><button type="button" onClick={() => setView("questions")} className="mt-2 text-xs font-bold text-lavender-ink hover:underline">Chọn câu hỏi khác</button></div><button type="button" onClick={() => setPinnedQuestion(null)} className="rounded-lg p-1.5 text-ink-muted hover:bg-white/70 hover:text-ink" aria-label="Bỏ câu hỏi gợi mở"><X className="size-4" /></button></div></div>}

          <label htmlFor="argument-body" className="sr-only">Nội dung bài lập luận</label>
          <textarea
            id="argument-body"
            value={draft}
            maxLength={50000}
            onChange={(event) => { setDraft(event.target.value); setFieldError(null); setActionError(null); }}
            placeholder="Bắt đầu từ điều bạn thực sự nghĩ…"
            className={`mt-5 min-h-[30rem] w-full resize-y rounded-2xl border bg-paper px-5 py-5 font-reading text-[1.08rem] leading-8 text-ink shadow-inner outline-none transition-colors placeholder:text-ink-muted/60 ${fieldError ? "border-danger" : "border-line-strong focus:border-brand"}`}
            aria-invalid={Boolean(fieldError)}
            aria-describedby="argument-help"
          />
          <div id="argument-help" className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-ink-muted">
            <span className={fieldError ? "font-semibold text-danger" : ""}>{fieldError ?? "Nhấn Ctrl/⌘ + S để lưu nhanh."}</span>
            <span>{draft.length.toLocaleString("vi-VN")} / 50.000</span>
          </div>
        </div>}
        {view === "audio" && <PracticeAudioPanel
          session={session}
          draftDirty={dirty}
          onSessionChange={setSession}
          onConflict={handleConflict}
          onVersionsChanged={() => setVersionsKey((value) => value + 1)}
          onInsertTranscript={(text, mode) => {
            setDraft((current) => mode === "replace" ? text : `${current.trimEnd()}${current.trim() ? "\n\n" : ""}${text}`);
            setView("write");
            pushToast("Bản chép lời đã được đưa vào bài. Hãy xem lại trước khi lưu.", "info");
          }}
        />}
        {view === "versions" && <ArgumentVersionsPanel sessionId={session.id} currentRecordingId={session.argument?.current_recording_id ?? null} refreshKey={versionsKey} />}
        {view === "notes" && <SessionNotesPanel sessionId={session.id} revision={session.revision} onRevisionChange={(revision) => setSession((current) => current ? { ...current, revision } : current)} onConflict={handleConflict} />}
        {view === "sources" && <ReferenceSourcesPanel sessionId={session.id} revision={session.revision} onRevisionChange={(revision) => setSession((current) => current ? { ...current, revision } : current)} onConflict={handleConflict} />}
        {view === "questions" && <AiQuestionsPanel sessionId={session.id} onChooseQuestion={(question) => { setPinnedQuestion(question); setView("write"); }} />}
      </div>

      <Dialog open={conflictOpen} title="Bài đã thay đổi ở một nơi khác" description="Bản bạn đang soạn vẫn được giữ. Hãy chọn cách tiếp tục." onClose={() => setConflictOpen(false)}>
        <div className="grid gap-2">
          <Button variant="brand" onClick={() => {
            if (!latestSession) return;
            const latestBody = sessionBody(latestSession);
            setSession(latestSession); setDraft(latestBody); setSavedBody(latestBody); setConflictOpen(false);
          }}>Dùng bản mới nhất</Button>
          <Button variant="secondary" onClick={() => {
            if (!latestSession) return;
            setSession(latestSession); setSavedBody(sessionBody(latestSession)); setConflictOpen(false);
            pushToast("Bản đang soạn được giữ lại. Hãy xem lại rồi lưu lần nữa.", "info");
          }}>Giữ bản đang soạn</Button>
        </div>
      </Dialog>
    </section>
  );
}
