"use client";

import { ArrowDown, ArrowUp, ListTree, PencilLine, Plus, RefreshCw, Search, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { adminApi } from "@/lib/admin/admin-api";
import type { AdminArgumentStructure, AdminArgumentStructureInput } from "@/lib/admin/types";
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

type StepValue = { key: string; title: string; prompt: string };
type Values = { name: string; description: string; steps: StepValue[] };
const newStep = (): StepValue => ({
  key: crypto.randomUUID(),
  title: "",
  prompt: "",
});
const emptyValues = (): Values => ({
  name: "",
  description: "",
  steps: [newStep()],
});
const parsePage = (value: string | null) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};
const parseStatus = (value: string | null): AdminArgumentStructure["status"] | undefined => (value === "active" || value === "inactive" ? value : undefined);

function listHref(page: number, search: string, status?: AdminArgumentStructure["status"]) {
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return `/quan-tri/cau-truc-lap-luan${query.size ? `?${query}` : ""}`;
}

const messageFor = (error: unknown, fallback: string) => (error instanceof ApiError ? error.message : fallback);

export function AdminArgumentStructures() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const page = parsePage(searchParams.get("page"));
  const search = (searchParams.get("search") ?? "").trim();
  const status = parseStatus(searchParams.get("status"));
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${page}:${search}:${status ?? "all"}:${reloadKey}`;
  const [state, setState] = useState<{
    key: string;
    result: PaginatedResponse<AdminArgumentStructure> | null;
    error: string | null;
  }>({ key: "", result: null, error: null });
  const [editing, setEditing] = useState<AdminArgumentStructure | "new" | null>(null);
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusTarget, setStatusTarget] = useState<AdminArgumentStructure | null>(null);

  useEffect(() => {
    let active = true;
    adminApi
      .listArgumentStructures({ page, search: search || undefined, status })
      .then((result) => {
        if (active) setState({ key: requestKey, result, error: null });
      })
      .catch((error: unknown) => {
        if (active)
          setState({
            key: requestKey,
            result: null,
            error: messageFor(error, "Không thể tải cấu trúc lập luận."),
          });
      });
    return () => {
      active = false;
    };
  }, [page, requestKey, search, status]);

  const current = state.key === requestKey ? state : null;

  function openForm(structure?: AdminArgumentStructure) {
    setEditing(structure ?? "new");
    setValues(
      structure
        ? {
            name: structure.name,
            description: structure.description ?? "",
            steps: structure.steps.map((step) => ({
              key: String(step.id),
              title: step.title,
              prompt: step.prompt,
            })),
          }
        : emptyValues(),
    );
    setErrors({});
    setMessage("");
  }

  function updateStep(index: number, field: "title" | "prompt", value: string) {
    setValues((currentValues) => ({
      ...currentValues,
      steps: currentValues.steps.map((step, stepIndex) => (stepIndex === index ? { ...step, [field]: value } : step)),
    }));
  }

  function moveStep(index: number, direction: -1 | 1) {
    setValues((currentValues) => {
      const next = [...currentValues.steps];
      const target = index + direction;
      if (target < 0 || target >= next.length) return currentValues;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...currentValues, steps: next };
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setErrors({});
    setMessage("");
    const input: AdminArgumentStructureInput = {
      name: values.name,
      description: values.description.trim() || null,
      steps: values.steps.map(({ title, prompt }) => ({ title, prompt })),
    };
    try {
      const response = editing === "new" ? await adminApi.createArgumentStructure(input) : await adminApi.updateArgumentStructure(editing.id, input);
      pushToast(response.message ?? "Đã lưu cấu trúc lập luận.");
      setEditing(null);
      setReloadKey((value) => value + 1);
    } catch (error) {
      if (error instanceof ApiError) setErrors(error.errors);
      setMessage(messageFor(error, "Không thể lưu cấu trúc lập luận."));
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus() {
    if (!statusTarget) return;
    const next = statusTarget.status === "active" ? "inactive" : "active";
    setBusy(true);
    try {
      await adminApi.updateArgumentStructureStatus(statusTarget.id, next);
      pushToast(next === "active" ? "Đã khôi phục cấu trúc." : "Đã ngừng sử dụng cấu trúc.");
      setStatusTarget(null);
      setReloadKey((value) => value + 1);
    } catch (error) {
      setMessage(messageFor(error, "Không thể cập nhật trạng thái cấu trúc."));
    } finally {
      setBusy(false);
    }
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.push(listHref(1, String(data.get("search") ?? "").trim(), parseStatus(String(data.get("status") ?? ""))));
  }

  const result = current?.result;
  return (
    <section>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">Hướng dẫn tư duy</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold text-ink sm:text-5xl">Cấu trúc lập luận</h1>
          <p className="mt-4 text-base leading-7 text-ink-secondary">Tạo những khung gợi ý ngắn gọn để người luyện tập biết cách phát triển quan điểm theo từng bước.</p>
        </div>
        <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => openForm()}>
          Tạo cấu trúc
        </Button>
      </div>
      <form key={`${search}:${status ?? "all"}`} onSubmit={applyFilters} className="mt-7 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          <input name="search" aria-label="Tìm cấu trúc" defaultValue={search} placeholder="Tìm tên hoặc mô tả" className="min-h-11 w-full rounded-xl border border-line-strong bg-surface py-2.5 pl-10 pr-3 text-sm" />
        </div>
        <select name="status" aria-label="Trạng thái cấu trúc" defaultValue={status ?? ""} className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm">
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang sử dụng</option>
          <option value="inactive">Đã ngừng</option>
        </select>
        <Button type="submit" variant="secondary" icon={<Search className="size-4" />}>
          Tìm kiếm
        </Button>
      </form>
      <div className="mt-7" aria-live="polite">
        {!result && !current?.error && (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-72" />
            ))}
          </div>
        )}
        {current?.error && (
          <Banner
            tone="error"
            title="Không tải được cấu trúc"
            action={
              <Button size="sm" variant="secondary" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>
                Thử lại
              </Button>
            }
          >
            {current.error}
          </Banner>
        )}
        {result?.data.length === 0 && <EmptyState icon={<ListTree className="size-5" />} title="Chưa có cấu trúc phù hợp" description="Tạo cấu trúc đầu tiên hoặc thay đổi bộ lọc hiện tại." />}
        {result && result.data.length > 0 && (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {result.data.map((structure) => (
                <article key={structure.id} className="rounded-3xl border border-line bg-surface p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${structure.status === "active" ? "bg-[#edf8f4] text-success" : "bg-warm text-ink-muted"}`}>{structure.status === "active" ? "Đang sử dụng" : "Đã ngừng"}</span>
                    <span className="text-xs text-ink-muted">{structure.steps.length} bước</span>
                  </div>
                  <h2 className="mt-4 text-balance font-display text-2xl font-semibold text-ink">{structure.name}</h2>
                  {structure.description && <p className="mt-2 text-sm leading-6 text-ink-secondary">{structure.description}</p>}
                  <ol className="mt-4 space-y-2">
                    {structure.steps.map((step) => (
                      <li key={step.id} className="flex gap-2 text-sm">
                        <span className="font-bold text-brand">{step.position}.</span>
                        <span className="text-ink-secondary">
                          <strong className="text-ink">{step.title}</strong> — {step.prompt}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" icon={<PencilLine className="size-4" />} onClick={() => openForm(structure)}>
                      Chỉnh sửa
                    </Button>
                    <Button size="sm" variant="secondary" icon={structure.status === "active" ? <ToggleLeft className="size-4" /> : <ToggleRight className="size-4" />} onClick={() => setStatusTarget(structure)}>
                      {structure.status === "active" ? "Ngừng sử dụng" : "Khôi phục"}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-7">
              <Pagination page={result.meta.current_page} lastPage={result.meta.last_page} makeHref={(next) => listHref(next, search, status)} />
            </div>
          </>
        )}
      </div>
      <Dialog
        open={editing !== null}
        size="wide"
        title={editing === "new" ? "Tạo cấu trúc lập luận" : "Chỉnh sửa cấu trúc"}
        description="Thứ tự hiển thị của các bước được tính từ trên xuống."
        onClose={() => {
          if (!busy) setEditing(null);
        }}
      >
        {message && (
          <div className="mb-4">
            <Banner tone="error">{message}</Banner>
          </div>
        )}
        <form onSubmit={submit} className="space-y-4">
          <Field id="structure-name" label="Tên cấu trúc" value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} error={errors.name?.[0]} maxLength={120} required disabled={busy} />
          <Textarea
            id="structure-description"
            label="Mô tả"
            value={values.description}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            error={errors.description?.[0]}
            maxLength={2000}
            optional
            disabled={busy}
          />
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-ink">Các bước hướng dẫn</p>
              <Button
                size="sm"
                variant="secondary"
                icon={<Plus className="size-4" />}
                disabled={busy || values.steps.length >= 10}
                onClick={() =>
                  setValues((current) => ({
                    ...current,
                    steps: [...current.steps, newStep()],
                  }))
                }
              >
                Thêm bước
              </Button>
            </div>
            {errors.steps?.[0] && <p className="mt-1 text-xs font-semibold text-danger">{errors.steps[0]}</p>}
            <div className="mt-3 space-y-3">
              {values.steps.map((step, index) => (
                <div key={step.key} className="rounded-2xl border border-line bg-warm/45 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-bold text-brand">Bước {index + 1}</p>
                    <div className="flex gap-1">
                      <button type="button" aria-label="Đưa bước lên" disabled={index === 0 || busy} onClick={() => moveStep(index, -1)} className="rounded-lg p-2 hover:bg-surface disabled:opacity-35">
                        <ArrowUp className="size-4" />
                      </button>
                      <button type="button" aria-label="Đưa bước xuống" disabled={index === values.steps.length - 1 || busy} onClick={() => moveStep(index, 1)} className="rounded-lg p-2 hover:bg-surface disabled:opacity-35">
                        <ArrowDown className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Xóa bước"
                        disabled={values.steps.length === 1 || busy}
                        onClick={() =>
                          setValues((current) => ({
                            ...current,
                            steps: current.steps.filter((_, stepIndex) => stepIndex !== index),
                          }))
                        }
                        className="rounded-lg p-2 text-danger hover:bg-surface disabled:opacity-35"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                  <Field id={`step-title-${index}`} label="Tên bước" value={step.title} onChange={(event) => updateStep(index, "title", event.target.value)} error={errors[`steps.${index}.title`]?.[0]} maxLength={150} required disabled={busy} />
                  <div className="mt-3">
                    <Textarea id={`step-prompt-${index}`} label="Gợi ý thực hiện" value={step.prompt} onChange={(event) => updateStep(index, "prompt", event.target.value)} error={errors[`steps.${index}.prompt`]?.[0]} maxLength={1000} required disabled={busy} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" disabled={busy} onClick={() => setEditing(null)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary" loading={busy}>
              Lưu cấu trúc
            </Button>
          </div>
        </form>
      </Dialog>
      <Dialog
        open={Boolean(statusTarget)}
        title={statusTarget?.status === "active" ? "Ngừng sử dụng cấu trúc?" : "Khôi phục cấu trúc?"}
        description="Những phiên đã bắt đầu vẫn giữ nguyên hướng dẫn. Thay đổi này chỉ áp dụng khi chọn cấu trúc cho nội dung mới."
        confirmLabel={statusTarget?.status === "active" ? "Ngừng sử dụng" : "Khôi phục"}
        destructive={statusTarget?.status === "active"}
        busy={busy}
        onClose={() => {
          if (!busy) setStatusTarget(null);
        }}
        onConfirm={() => void changeStatus()}
      />
    </section>
  );
}
