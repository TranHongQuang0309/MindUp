"use client";

import { ExternalLink, Library, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { ApiError, type ValidationErrors } from "@/lib/api/client";
import { referenceSourceApi, type ReferenceSourceInput } from "@/lib/practice-sessions/reference-source-api";
import type { ReferenceSource } from "@/lib/practice-sessions/types";

const emptyInput: ReferenceSourceInput = { source_name: "", url: null, citation: null };

export function ReferenceSourcesPanel({ sessionId, revision, onRevisionChange, onConflict }: {
  sessionId: number;
  revision: number;
  onRevisionChange: (revision: number) => void;
  onConflict: () => Promise<void>;
}) {
  const { pushToast } = useToast();
  const [sources, setSources] = useState<ReferenceSource[]>([]);
  const [input, setInput] = useState<ReferenceSourceInput>(emptyInput);
  const [editing, setEditing] = useState<ReferenceSource | null>(null);
  const [deleting, setDeleting] = useState<ReferenceSource | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    referenceSourceApi.list(sessionId).then((response) => {
      if (active) { setSources(response.data); setLoading(false); }
    }).catch((requestError: unknown) => {
      if (active) { setError(requestError instanceof ApiError ? requestError.message : "Không thể tải tài liệu tham khảo."); setLoading(false); }
    });
    return () => { active = false; };
  }, [sessionId]);

  const normalized = {
    source_name: input.source_name.trim(),
    url: input.url?.trim() || null,
    citation: input.citation?.trim() || null,
  };

  async function saveSource() {
    if (busy || normalized.source_name === "") return;
    setBusy(true); setError(null); setErrors({});
    try {
      const response = editing
        ? await referenceSourceApi.update(sessionId, editing.id, revision, normalized)
        : await referenceSourceApi.create(sessionId, revision, normalized);
      setSources((items) => editing ? items.map((item) => item.id === editing.id ? response.data : item) : [...items, response.data]);
      onRevisionChange(response.meta.session_revision);
      setEditing(null); setInput(emptyInput);
      pushToast(editing ? "Tài liệu đã được cập nhật." : "Đã thêm tài liệu tham khảo.");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) await onConflict();
      else if (requestError instanceof ApiError && requestError.status === 422) setErrors(requestError.errors);
      else setError(requestError instanceof ApiError ? requestError.message : "Không thể lưu tài liệu tham khảo.");
    } finally { setBusy(false); }
  }

  async function removeSource() {
    if (!deleting || busy) return;
    setBusy(true); setError(null);
    try {
      const response = await referenceSourceApi.remove(sessionId, deleting.id, revision);
      setSources((items) => items.filter((item) => item.id !== deleting.id));
      onRevisionChange(response.data.session_revision);
      setDeleting(null);
      pushToast("Tài liệu tham khảo đã được xóa.");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) await onConflict();
      else setError(requestError instanceof ApiError ? requestError.message : "Không thể xóa tài liệu tham khảo.");
    } finally { setBusy(false); }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-sm sm:p-7">
        <h2 className="font-display text-3xl font-semibold text-ink">Nguồn bạn đang dùng</h2>
        <p className="mt-2 text-sm leading-6 text-ink-muted">Lưu lại bài viết, báo cáo hoặc trích dẫn giúp lập luận rõ ràng hơn.</p>
        {error && <div className="mt-4"><Banner tone="error">{error}</Banner></div>}
        <div className="mt-5 grid gap-4">
          <Field id="source-name" label="Tên nguồn" value={input.source_name} maxLength={255} error={errors.source_name?.[0]} onChange={(event) => setInput((value) => ({ ...value, source_name: event.target.value }))} />
          <Field id="source-url" label="Đường dẫn" type="url" optional value={input.url ?? ""} maxLength={2048} error={errors.url?.[0]} placeholder="https://…" onChange={(event) => setInput((value) => ({ ...value, url: event.target.value }))} />
          <Textarea id="source-citation" label="Điều đáng chú ý" optional value={input.citation ?? ""} maxLength={10000} error={errors.citation?.[0]} onChange={(event) => setInput((value) => ({ ...value, citation: event.target.value }))} />
          <div className="flex flex-wrap justify-end gap-2">
            {editing && <Button variant="ghost" onClick={() => { setEditing(null); setInput(emptyInput); }}>Hủy sửa</Button>}
            <Button icon={editing ? <Pencil className="size-4" /> : <Plus className="size-4" />} loading={busy} disabled={normalized.source_name === ""} onClick={() => { void saveSource(); }}>{editing ? "Lưu thay đổi" : "Thêm tài liệu"}</Button>
          </div>
        </div>
      </div>

      {loading ? <p className="text-sm text-ink-muted">Đang tải tài liệu…</p> : sources.length === 0 ? <EmptyState icon={<Library className="size-5" />} title="Chưa có tài liệu tham khảo" description="Những nguồn bạn lưu cho phiên này sẽ xuất hiện tại đây." /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {sources.map((source) => <article key={source.id} className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
            <h3 className="font-bold text-ink">{source.source_name}</h3>
            {source.citation && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink-secondary">{source.citation}</p>}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              {source.url ? <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">Mở nguồn <ExternalLink className="size-3.5" /></a> : <span />}
              <div className="flex gap-1"><Button variant="ghost" size="sm" icon={<Pencil className="size-3.5" />} onClick={() => { setEditing(source); setInput({ source_name: source.source_name, url: source.url, citation: source.citation }); }}>Sửa</Button><Button variant="ghost" size="sm" icon={<Trash2 className="size-3.5" />} onClick={() => setDeleting(source)}>Xóa</Button></div>
            </div>
          </article>)}
        </div>
      )}

      <Dialog open={Boolean(deleting)} title="Xóa tài liệu này?" description="Bài viết và các phiên bản đã lưu sẽ không bị thay đổi." confirmLabel="Xóa tài liệu" destructive busy={busy} onConfirm={() => { void removeSource(); }} onClose={() => { if (!busy) setDeleting(null); }} />
    </div>
  );
}
