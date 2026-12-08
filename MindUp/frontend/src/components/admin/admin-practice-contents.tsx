"use client";

import { BookMarked, PencilLine, Plus, RefreshCw, RotateCcw, Search, ToggleLeft, ToggleRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Textarea } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { PracticeContentClassificationFields } from "@/components/practice-contents/practice-content-classification-fields";
import { ContentQualityChecklistFields, emptyContentQualityChecklist, type ContentQualityChecklist } from "@/components/admin/content-quality-checklist";
import { adminApi } from "@/lib/admin/admin-api";
import type { AdminContentInput, AdminPracticeContent } from "@/lib/admin/types";
import { ApiError, type ValidationErrors } from "@/lib/api/client";
import type { PaginatedResponse, PracticeContentStatus } from "@/lib/practice-contents/types";

type Values = { title: string; description: string; guidance: string };
const emptyValues: Values = { title: "", description: "", guidance: "" };
const parsePage = (value: string | null) => { const page = Number(value); return Number.isInteger(page) && page > 0 ? page : 1; };
const parseStatus = (value: string | null): PracticeContentStatus | undefined => value === "available" || value === "unavailable" ? value : undefined;

function listHref(page: number, search: string, status?: PracticeContentStatus) {
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return `/quan-tri/noi-dung${query.size ? `?${query.toString()}` : ""}`;
}

function messageFor(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) return fallback;
  if (error.status === 401) return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (error.status === 403) return "Tài khoản hiện tại không có quyền quản trị nội dung.";
  return error.message;
}

export function AdminPracticeContents() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const page = parsePage(searchParams.get("page"));
  const search = (searchParams.get("search") ?? "").trim();
  const status = parseStatus(searchParams.get("status"));
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${page}:${search}:${status ?? "all"}:${reloadKey}`;
  const [state, setState] = useState<{ key: string; result: PaginatedResponse<AdminPracticeContent> | null; error: string | null }>({ key: "", result: null, error: null });
  const [editing, setEditing] = useState<AdminPracticeContent | "new" | null>(null);
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [formMessage, setFormMessage] = useState("");
  const [formBusy, setFormBusy] = useState(false);
  const [statusTarget, setStatusTarget] = useState<AdminPracticeContent | null>(null);
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [topicIds, setTopicIds] = useState<number[]>([]);
  const [structureId, setStructureId] = useState<number | null>(null);
  const [qualityChecklist, setQualityChecklist] = useState<ContentQualityChecklist>(emptyContentQualityChecklist);
  const [statusChecklist, setStatusChecklist] = useState<ContentQualityChecklist>(emptyContentQualityChecklist);
  const current = state.key === requestKey ? state : null;

  useEffect(() => {
    let active = true;
    adminApi.listContents({ page, search: search || undefined, status })
      .then((result) => { if (active) setState({ key: requestKey, result, error: null }); })
      .catch((error: unknown) => { if (active) setState({ key: requestKey, result: null, error: messageFor(error, "Không thể tải nội dung dùng chung.") }); });
    return () => { active = false; };
  }, [page, requestKey, search, status]);

  const result = current?.result ?? null;
  const error = current?.error ?? null;
  const fieldError = (field: keyof Values) => errors[field]?.[0];

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.push(listHref(1, String(data.get("search") ?? "").trim(), parseStatus(String(data.get("status") ?? ""))));
  }

  function openForm(content?: AdminPracticeContent) {
    setEditing(content ?? "new");
    setValues(content ? { title: content.title, description: content.description, guidance: content.guidance ?? "" } : emptyValues);
    setErrors({});
    setFormMessage("");
    setTopicIds(content?.topics?.filter((topic) => topic.status === "active").map((topic) => topic.id) ?? []);
    setStructureId(content?.argument_structure?.status === "active" ? content.argument_structure.id : null);
    setQualityChecklist(emptyContentQualityChecklist());
  }

  async function submitContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setFormBusy(true);
    setErrors({});
    setFormMessage("");
    if (structureId === null) {
      setErrors((currentErrors) => ({ ...currentErrors, argument_structure_id: ["Vui lòng chọn một cấu trúc lập luận."] }));
      setFormBusy(false);
      return;
    }
    const input: AdminContentInput = { ...values, guidance: values.guidance.trim(), topic_ids: topicIds, argument_structure_id: structureId, quality_checklist: qualityChecklist };
    try {
      const response = editing === "new" ? await adminApi.createContent(input) : await adminApi.updateContent(editing.id, input);
      pushToast(response.message ?? (editing === "new" ? "Đã tạo nội dung dùng chung." : "Đã cập nhật nội dung dùng chung."));
      setEditing(null);
      setReloadKey((value) => value + 1);
    } catch (requestError) {
      if (requestError instanceof ApiError) setErrors(requestError.errors);
      setFormMessage(messageFor(requestError, "Không thể lưu nội dung dùng chung."));
    } finally {
      setFormBusy(false);
    }
  }

  async function changeStatus() {
    if (!statusTarget) return;
    const nextStatus: PracticeContentStatus = statusTarget.status === "available" ? "unavailable" : "available";
    setStatusBusy(true);
    setStatusError(null);
    try {
      const response = await adminApi.updateContentStatus(statusTarget.id, nextStatus, nextStatus === "available" ? statusChecklist : undefined);
      setState((currentState) => currentState.result ? { ...currentState, result: { ...currentState.result, data: currentState.result.data.map((content) => content.id === response.data.id ? response.data : content) } } : currentState);
      pushToast(nextStatus === "available" ? "Đã khôi phục nội dung dùng chung." : "Đã ngừng cung cấp nội dung dùng chung.");
      setStatusTarget(null);
      setStatusChecklist(emptyContentQualityChecklist());
    } catch (requestError) {
      setStatusError(messageFor(requestError, "Không thể cập nhật trạng thái nội dung."));
    } finally {
      setStatusBusy(false);
    }
  }

  return (
    <section>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div className="max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">Thư viện dùng chung</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">Nội dung luyện tập</h1><p className="mt-4 text-base leading-7 text-ink-secondary">Xây dựng và duy trì những chủ đề mà mọi người có thể lựa chọn khi bắt đầu luyện tập.</p></div><Button variant="primary" icon={<Plus className="size-4" />} onClick={() => openForm()}>Tạo nội dung</Button></div>

      <form key={`${search}:${status ?? "all"}`} onSubmit={applyFilters} className="mt-7 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
        <label className="sr-only" htmlFor="admin-content-search">Tìm nội dung</label><div className="relative"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" /><input id="admin-content-search" name="search" defaultValue={search} maxLength={255} placeholder="Tìm trong tiêu đề hoặc mô tả" className="min-h-11 w-full rounded-xl border border-line-strong bg-surface py-2.5 pl-10 pr-3 text-sm text-ink" /></div>
        <label className="sr-only" htmlFor="admin-content-status">Trạng thái</label><select id="admin-content-status" name="status" defaultValue={status ?? ""} className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm text-ink"><option value="">Tất cả trạng thái</option><option value="available">Đang hoạt động</option><option value="unavailable">Đã ẩn</option></select>
        <Button type="submit" variant="secondary" icon={<Search className="size-4" />}>Tìm kiếm</Button>
      </form>

      <div className="mt-7" aria-live="polite">
        {!result && !error && <div aria-label="Đang tải nội dung dùng chung" aria-busy="true" className="grid gap-4 md:grid-cols-2">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-64" />)}</div>}
        {error && <Banner tone="error" title="Không tải được nội dung" action={<Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button>}>{error}</Banner>}
        {result?.data.length === 0 && <EmptyState icon={<BookMarked className="size-5" />} title={search || status ? "Không tìm thấy nội dung phù hợp với bộ lọc" : "Chưa có nội dung dùng chung"} description={search || status ? "Hãy thử từ khóa hoặc trạng thái khác." : "Tạo chủ đề đầu tiên để mọi người có thể bắt đầu luyện tập."} action={search || status ? <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => router.push(listHref(1, ""))}>Xóa bộ lọc</Button> : <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => openForm()}>Tạo nội dung</Button>} />}
        {result && result.data.length > 0 && <><div className="grid gap-4 md:grid-cols-2">{result.data.map((content) => <article key={content.id} className="flex flex-col rounded-3xl border border-line bg-surface p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${content.status === "available" ? "bg-[#edf8f4] text-success" : "bg-warm text-ink-muted"}`}>{content.status === "available" ? "Đang cung cấp" : "Đã ngừng"}</span><span className="text-xs text-ink-muted">#{content.id}</span></div><h2 className="mt-4 font-display text-2xl font-semibold text-ink">{content.title}</h2><p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-secondary">{content.description}</p>{(content.topics?.length ?? 0) > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{content.topics?.map((topic) => <span key={topic.id} className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand">{topic.name}</span>)}</div>}{content.argument_structure && <p className="mt-3 text-xs font-bold text-lavender-ink">Cấu trúc: {content.argument_structure.name}</p>}<p className="mt-4 text-xs text-ink-muted">Tạo bởi {content.creator.full_name}</p><div className="mt-auto flex flex-wrap gap-2 pt-6"><Button variant="secondary" size="sm" icon={<PencilLine className="size-4" />} onClick={() => openForm(content)}>Chỉnh sửa</Button><Button variant="secondary" size="sm" icon={content.status === "available" ? <ToggleLeft className="size-4" /> : <ToggleRight className="size-4" />} onClick={() => { setStatusError(null); setStatusTarget(content); }}>{content.status === "available" ? "Ngừng cung cấp" : "Khôi phục"}</Button></div></article>)}</div><div className="mt-7"><Pagination page={result.meta.current_page} lastPage={result.meta.last_page} makeHref={(nextPage) => listHref(nextPage, search, status)} /></div></>}
      </div>

      <Dialog open={editing !== null} title={editing === "new" ? "Tạo nội dung dùng chung" : "Chỉnh sửa nội dung"} description="Nội dung này xuất hiện trong thư viện dùng chung của MindUp." size="wide" onClose={() => { if (!formBusy) setEditing(null); }}>
        {formMessage && <div className="mb-4"><Banner tone="error">{formMessage}</Banner></div>}
        <form onSubmit={submitContent} noValidate className="space-y-4"><Field id="admin-content-title" label="Tiêu đề" value={values.title} onChange={(event) => { setValues((currentValues) => ({ ...currentValues, title: event.target.value })); setErrors((currentErrors) => ({ ...currentErrors, title: [] })); }} error={fieldError("title")} hint="20–150 ký tự; diễn đạt trung lập và có thể lập luận từ nhiều hướng." minLength={20} maxLength={150} required disabled={formBusy} /><Textarea id="admin-content-description" label="Mô tả bối cảnh" value={values.description} onChange={(event) => { setValues((currentValues) => ({ ...currentValues, description: event.target.value })); setErrors((currentErrors) => ({ ...currentErrors, description: [] })); }} error={fieldError("description")} hint="100–600 ký tự; cung cấp bối cảnh trung lập, không đặt URL trong phần này." minLength={100} maxLength={600} required disabled={formBusy} /><Textarea id="admin-content-guidance" label="Gợi ý tìm hiểu" value={values.guidance} onChange={(event) => { setValues((currentValues) => ({ ...currentValues, guidance: event.target.value })); setErrors((currentErrors) => ({ ...currentErrors, guidance: [] })); }} error={fieldError("guidance")} hint="Gợi ý các khía cạnh cần cân nhắc, không đưa sẵn kết luận hoặc URL nguồn." maxLength={5000} required disabled={formBusy} /><PracticeContentClassificationFields topicIds={topicIds} structureId={structureId} onTopicIdsChange={setTopicIds} onStructureIdChange={setStructureId} disabled={formBusy} maxTopics={3} required errors={{ topics: errors.topic_ids?.[0] ?? errors["topic_ids.0"]?.[0], structure: errors.argument_structure_id?.[0] }} /><ContentQualityChecklistFields value={qualityChecklist} onChange={setQualityChecklist} disabled={formBusy} error={errors.quality_checklist?.[0] ?? Object.entries(errors).find(([key]) => key.startsWith("quality_checklist."))?.[1]?.[0]} /><div className="flex justify-end gap-2 pt-2"><Button variant="secondary" disabled={formBusy} onClick={() => setEditing(null)}>Hủy</Button><Button type="submit" variant="primary" loading={formBusy}>{editing === "new" ? "Tạo nội dung" : "Lưu thay đổi"}</Button></div></form>
      </Dialog>

      <Dialog open={Boolean(statusTarget)} title={statusTarget?.status === "available" ? "Ngừng cung cấp nội dung?" : "Khôi phục nội dung?"} description={statusTarget?.status === "available" ? "Nội dung sẽ không thể được dùng để bắt đầu phiên mới. Các phiên đã có và snapshot của chúng không bị ảnh hưởng." : "Kiểm duyệt lại nội dung trước khi đưa trở lại thư viện dùng chung."} confirmLabel={statusTarget?.status === "available" ? "Ngừng cung cấp" : "Khôi phục"} destructive={statusTarget?.status === "available"} busy={statusBusy} onClose={() => { if (!statusBusy) { setStatusTarget(null); setStatusChecklist(emptyContentQualityChecklist()); } }} onConfirm={() => { void changeStatus(); }}>{statusTarget?.status === "unavailable" && <ContentQualityChecklistFields value={statusChecklist} onChange={setStatusChecklist} disabled={statusBusy} error={statusError ?? undefined} />}{statusTarget?.status === "available" && statusError && <Banner tone="error">{statusError}</Banner>}</Dialog>
    </section>
  );
}
