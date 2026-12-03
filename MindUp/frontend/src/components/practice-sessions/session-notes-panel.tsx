"use client";

import { Pencil, Plus, StickyNote, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api/client";
import { sessionNoteApi } from "@/lib/practice-sessions/session-note-api";
import type { SessionNote } from "@/lib/practice-sessions/types";

export function SessionNotesPanel({ sessionId, revision, onRevisionChange, onConflict }: {
  sessionId: number;
  revision: number;
  onRevisionChange: (revision: number) => void;
  onConflict: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [notes, setNotes] = useState<SessionNote[]>([]);
  const [body, setBody] = useState("");
  const [editing, setEditing] = useState<SessionNote | null>(null);
  const [deleting, setDeleting] = useState<SessionNote | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    sessionNoteApi.list(sessionId).then((response) => {
      if (active) { setNotes(response.data); setLoading(false); }
    }).catch((requestError: unknown) => {
      if (active) { setError(requestError instanceof ApiError ? requestError.message : "Không thể tải ghi chú."); setLoading(false); }
    });
    return () => { active = false; };
  }, [sessionId]);

  async function saveNote() {
    if (busy || body.trim() === "") return;
    setBusy(true);
    setError(null);
    setFieldError(null);
    try {
      const response = editing
        ? await sessionNoteApi.update(sessionId, editing.id, revision, body.trim())
        : await sessionNoteApi.create(sessionId, revision, body.trim());
      setNotes((items) => editing ? items.map((item) => item.id === editing.id ? response.data : item) : [...items, response.data]);
      onRevisionChange(response.meta.session_revision);
      setBody("");
      setEditing(null);
      pushToast(editing ? "Ghi chú đã được cập nhật." : "Đã thêm ghi chú.");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) await onConflict();
      else if (requestError instanceof ApiError && requestError.status === 422) setFieldError(requestError.errors.body?.[0] ?? requestError.message);
      else setError(requestError instanceof ApiError ? requestError.message : "Không thể lưu ghi chú.");
    } finally {
      setBusy(false);
    }
  }

  async function removeNote() {
    if (!deleting || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await sessionNoteApi.remove(sessionId, deleting.id, revision);
      setNotes((items) => items.filter((item) => item.id !== deleting.id));
      onRevisionChange(response.data.session_revision);
      setDeleting(null);
      pushToast("Ghi chú đã được xóa.");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) await onConflict();
      else setError(requestError instanceof ApiError ? requestError.message : "Không thể xóa ghi chú.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
        <h2 className="font-display text-3xl font-semibold text-ink">Điều cần nhớ</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">Ghi nhanh dẫn chứng, câu hỏi hoặc điều bạn muốn quay lại sau.</p>
        {error && <div className="mt-4"><Banner tone="error">{error}</Banner></div>}
        <div className="mt-5">
          <Textarea id="note-body" label={editing ? "Sửa ghi chú" : "Ghi chú mới"} value={body} maxLength={10000} error={fieldError ?? undefined} onChange={(event) => setBody(event.target.value)} placeholder="Ví dụ: Tìm thêm số liệu cho luận điểm này…" />
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            {editing && <Button variant="ghost" onClick={() => { setEditing(null); setBody(""); }}>Hủy sửa</Button>}
            <Button icon={editing ? <Pencil className="size-4" /> : <Plus className="size-4" />} loading={busy} disabled={body.trim() === ""} onClick={() => { void saveNote(); }}>{editing ? "Lưu thay đổi" : "Thêm ghi chú"}</Button>
          </div>
        </div>
      </div>

      {loading ? <p className="text-sm text-ink-muted">Đang tải ghi chú…</p> : notes.length === 0 ? (
        <EmptyState icon={<StickyNote className="size-5" />} title="Chưa có ghi chú" description="Bạn có thể thêm ghi chú bất cứ lúc nào trong phiên luyện tập." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {notes.map((note) => <article key={note.id} className="rounded-2xl border border-line bg-butter/35 p-4">
            <p className="whitespace-pre-wrap text-sm leading-7 text-ink-secondary">{note.body}</p>
            <div className="mt-3 flex justify-end gap-1">
              <Button variant="ghost" size="sm" icon={<Pencil className="size-3.5" />} onClick={() => { setEditing(note); setBody(note.body); }}>Sửa</Button>
              <Button variant="ghost" size="sm" icon={<Trash2 className="size-3.5" />} onClick={() => setDeleting(note)}>Xóa</Button>
            </div>
          </article>)}
        </div>
      )}

      <Dialog open={Boolean(deleting)} title="Xóa ghi chú này?" description="Thao tác này không làm thay đổi bài viết hoặc các phiên bản đã lưu." confirmLabel="Xóa ghi chú" destructive busy={busy} onConfirm={() => { void removeNote(); }} onClose={() => { if (!busy) setDeleting(null); }} />
    </div>
  );
}
