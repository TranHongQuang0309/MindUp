"use client";

import { PencilLine, Plus, RefreshCw, RotateCcw, Search, Tags, ToggleLeft, ToggleRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { adminApi } from "@/lib/admin/admin-api";
import type { AdminTopic, AdminTopicInput } from "@/lib/admin/types";
import { ApiError, type ValidationErrors } from "@/lib/api/client";
import type { PaginatedResponse } from "@/lib/practice-contents/types";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Textarea } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

type Values = { name: string; description: string };
const emptyValues: Values = { name: "", description: "" };
const parsePage = (value: string | null) => { const page = Number(value); return Number.isInteger(page) && page > 0 ? page : 1; };
const parseStatus = (value: string | null): AdminTopic["status"] | undefined => value === "active" || value === "inactive" ? value : undefined;

function href(page: number, search: string, status?: AdminTopic["status"]) {
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return `/quan-tri/chu-de${query.size ? `?${query}` : ""}`;
}

function errorMessage(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 401) return "Phiên đăng nhập đã hết hạn.";
  if (error.status === 403) return "Bạn không có quyền quản lý chủ đề.";
  return error.message;
}

export function AdminTopics() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const page = parsePage(searchParams.get("page"));
  const search = (searchParams.get("search") ?? "").trim();
  const status = parseStatus(searchParams.get("status"));
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${page}:${search}:${status ?? "all"}:${reloadKey}`;
  const [state, setState] = useState<{ key: string; result: PaginatedResponse<AdminTopic> | null; error: string | null }>({ key: "", result: null, error: null });
  const [editing, setEditing] = useState<AdminTopic | "new" | null>(null);
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formMessage, setFormMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusTarget, setStatusTarget] = useState<AdminTopic | null>(null);

  useEffect(() => {
    let active = true;
    adminApi.listTopics({ page, search: search || undefined, status })
      .then((result) => { if (active) setState({ key: requestKey, result, error: null }); })
      .catch((error: unknown) => { if (active) setState({ key: requestKey, result: null, error: errorMessage(error, "Không thể tải danh sách chủ đề.") }); });
    return () => { active = false; };
  }, [page, requestKey, search, status]);

  const current = state.key === requestKey ? state : null;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.push(href(1, String(data.get("search") ?? "").trim(), parseStatus(String(data.get("status") ?? ""))));
  }

  function openForm(topic?: AdminTopic) {
    setEditing(topic ?? "new");
    setValues(topic ? { name: topic.name, description: topic.description ?? "" } : emptyValues);
    setErrors({});
    setFormMessage("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setErrors({});
    setFormMessage("");
    const input: AdminTopicInput = { name: values.name, description: values.description.trim() || null };
    try {
      const response = editing === "new" ? await adminApi.createTopic(input) : await adminApi.updateTopic(editing.id, input);
      pushToast(response.message ?? "Đã lưu chủ đề.");
      setEditing(null);
      setReloadKey((value) => value + 1);
    } catch (error) {
      if (error instanceof ApiError) setErrors(error.errors);
      setFormMessage(errorMessage(error, "Không thể lưu chủ đề."));
    } finally { setBusy(false); }
  }

  async function changeStatus() {
    if (!statusTarget) return;
    const next = statusTarget.status === "active" ? "inactive" : "active";
    setBusy(true);
    try {
      await adminApi.updateTopicStatus(statusTarget.id, next);
      pushToast(next === "active" ? "Đã khôi phục chủ đề." : "Đã ngừng sử dụng chủ đề.");
      setStatusTarget(null);
      setReloadKey((value) => value + 1);
    } catch (error) { setFormMessage(errorMessage(error, "Không thể cập nhật trạng thái chủ đề.")); }
    finally { setBusy(false); }
  }

  const result = current?.result;
  const loadError = current?.error;
  return <section>
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div className="max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">Phân loại nội dung</p><h1 className="mt-3 text-balance font-display text-4xl font-semibold text-ink sm:text-5xl">Chủ đề luyện tập</h1><p className="mt-4 text-base leading-7 text-ink-secondary">Tổ chức thư viện theo những mối quan tâm để người dùng dễ tìm và chọn ngẫu nhiên nội dung phù hợp.</p></div><Button variant="primary" icon={<Plus className="size-4" />} onClick={() => openForm()}>Tạo chủ đề</Button></div>
    <form key={`${search}:${status ?? "all"}`} onSubmit={applyFilters} className="mt-7 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto]"><div className="relative"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" /><input name="search" aria-label="Tìm chủ đề" defaultValue={search} maxLength={100} placeholder="Tìm tên hoặc mô tả" className="min-h-11 w-full rounded-xl border border-line-strong bg-surface py-2.5 pl-10 pr-3 text-sm" /></div><select name="status" aria-label="Trạng thái chủ đề" defaultValue={status ?? ""} className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm"><option value="">Tất cả trạng thái</option><option value="active">Đang sử dụng</option><option value="inactive">Đã ngừng</option></select><Button type="submit" variant="secondary" icon={<Search className="size-4" />}>Tìm kiếm</Button></form>
    <div className="mt-7" aria-live="polite">{!result && !loadError && <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-52" />)}</div>}{loadError && <Banner tone="error" title="Không tải được chủ đề" action={<Button size="sm" variant="secondary" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button>}>{loadError}</Banner>}{result?.data.length === 0 && <EmptyState icon={<Tags className="size-5" />} title={search || status ? "Không tìm thấy chủ đề phù hợp" : "Chưa có chủ đề"} description={search || status ? "Hãy thay đổi bộ lọc hoặc xóa bộ lọc." : "Tạo chủ đề đầu tiên để phân loại nội dung luyện tập."} action={search || status ? <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => router.push(href(1, ""))}>Xóa bộ lọc</Button> : undefined} />}{result && result.data.length > 0 && <><div className="grid gap-4 md:grid-cols-2">{result.data.map((topic) => <article key={topic.id} className="rounded-3xl border border-line bg-surface p-5 shadow-sm"><div className="flex items-center justify-between gap-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${topic.status === "active" ? "bg-[#edf8f4] text-success" : "bg-warm text-ink-muted"}`}>{topic.status === "active" ? "Đang sử dụng" : "Đã ngừng"}</span><span className="text-xs text-ink-muted">/{topic.slug}</span></div><h2 className="mt-4 text-balance font-display text-2xl font-semibold text-ink">{topic.name}</h2><p className="mt-2 min-h-12 text-sm leading-6 text-ink-secondary">{topic.description || "Chưa có mô tả."}</p><p className="mt-4 text-xs text-ink-muted">Tạo bởi {topic.creator.full_name}</p><div className="mt-5 flex flex-wrap gap-2"><Button size="sm" variant="secondary" icon={<PencilLine className="size-4" />} onClick={() => openForm(topic)}>Chỉnh sửa</Button><Button size="sm" variant="secondary" icon={topic.status === "active" ? <ToggleLeft className="size-4" /> : <ToggleRight className="size-4" />} onClick={() => setStatusTarget(topic)}>{topic.status === "active" ? "Ngừng sử dụng" : "Khôi phục"}</Button></div></article>)}</div><div className="mt-7"><Pagination page={result.meta.current_page} lastPage={result.meta.last_page} makeHref={(next) => href(next, search, status)} /></div></>}</div>
    <Dialog open={editing !== null} title={editing === "new" ? "Tạo chủ đề" : "Chỉnh sửa chủ đề"} description="Tên chủ đề sẽ được dùng trong bộ lọc nội dung luyện tập." onClose={() => { if (!busy) setEditing(null); }}>{formMessage && <div className="mb-4"><Banner tone="error">{formMessage}</Banner></div>}<form onSubmit={submit} className="space-y-4"><Field id="topic-name" label="Tên chủ đề" value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} error={errors.name?.[0]} maxLength={100} required disabled={busy} /><Textarea id="topic-description" label="Mô tả" value={values.description} onChange={(event) => setValues((current) => ({ ...current, description: event.target.value }))} error={errors.description?.[0]} maxLength={1000} optional disabled={busy} /><div className="flex justify-end gap-2"><Button variant="secondary" disabled={busy} onClick={() => setEditing(null)}>Hủy</Button><Button type="submit" variant="primary" loading={busy}>Lưu chủ đề</Button></div></form></Dialog>
    <Dialog open={Boolean(statusTarget)} title={statusTarget?.status === "active" ? "Ngừng sử dụng chủ đề?" : "Khôi phục chủ đề?"} description="Nội dung đã gắn chủ đề vẫn được giữ nguyên. Trạng thái chỉ ảnh hưởng lựa chọn mới và bộ lọc dành cho người dùng." confirmLabel={statusTarget?.status === "active" ? "Ngừng sử dụng" : "Khôi phục"} destructive={statusTarget?.status === "active"} busy={busy} onClose={() => { if (!busy) setStatusTarget(null); }} onConfirm={() => void changeStatus()} />
  </section>;
}
