"use client";

import { LockKeyhole, RefreshCw, Search, ShieldCheck, UnlockKeyhole, UsersRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { adminApi } from "@/lib/admin/admin-api";
import type { AdminUser } from "@/lib/admin/types";
import { ApiError } from "@/lib/api/client";
import type { PaginatedResponse } from "@/lib/practice-contents/types";

const parsePage = (value: string | null) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

const parseStatus = (value: string | null): AdminUser["status"] | undefined =>
  value === "active" || value === "locked" ? value : undefined;

function listHref(page: number, search: string, status?: AdminUser["status"]) {
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (page > 1) query.set("page", String(page));
  return `/quan-tri/nguoi-dung${query.size ? `?${query.toString()}` : ""}`;
}

function requestMessage(error: unknown) {
  if (!(error instanceof ApiError)) return "Không thể tải tài khoản người dùng.";
  if (error.status === 401) return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (error.status === 403) return "Tài khoản hiện tại không có quyền quản trị.";
  return error.message;
}

export function AdminUsers() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const page = parsePage(searchParams.get("page"));
  const search = (searchParams.get("search") ?? "").trim();
  const status = parseStatus(searchParams.get("status"));
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${page}:${search}:${status ?? "all"}:${reloadKey}`;
  const [state, setState] = useState<{ key: string; result: PaginatedResponse<AdminUser> | null; error: string | null }>({ key: "", result: null, error: null });
  const [selected, setSelected] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const current = state.key === requestKey ? state : null;

  useEffect(() => {
    let active = true;
    adminApi.listUsers({ page, search: search || undefined, status })
      .then((result) => { if (active) setState({ key: requestKey, result, error: null }); })
      .catch((error: unknown) => { if (active) setState({ key: requestKey, result: null, error: requestMessage(error) }); });
    return () => { active = false; };
  }, [page, requestKey, search, status]);

  const result = current?.result ?? null;
  const error = current?.error ?? null;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nextSearch = String(data.get("search") ?? "").trim();
    const rawStatus = String(data.get("status") ?? "");
    router.push(listHref(1, nextSearch, parseStatus(rawStatus)));
  }

  async function toggleStatus() {
    if (!selected || selected.role !== "user") return;
    const nextStatus: AdminUser["status"] = selected.status === "active" ? "locked" : "active";
    setBusy(true);
    setActionError(null);
    try {
      const response = await adminApi.updateUserStatus(selected.id, nextStatus);
      setState((currentState) => currentState.result ? {
        ...currentState,
        result: { ...currentState.result, data: currentState.result.data.map((user) => user.id === response.data.id ? response.data : user) },
      } : currentState);
      pushToast(nextStatus === "locked" ? "Đã khóa tài khoản và thu hồi các phiên đăng nhập." : "Đã mở khóa tài khoản.");
      setSelected(null);
    } catch (requestError) {
      setActionError(requestMessage(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <div className="max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">Quản trị tài khoản</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">Người dùng MindUp</h1><p className="mt-4 text-base leading-7 text-ink-secondary">Tìm tài khoản, theo dõi trạng thái và kiểm soát quyền truy cập khi cần thiết.</p></div>

      <form key={`${search}:${status ?? "all"}`} onSubmit={applyFilters} className="mt-7 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
        <label className="sr-only" htmlFor="admin-user-search">Tìm người dùng</label>
        <div className="relative"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" /><input id="admin-user-search" name="search" defaultValue={search} maxLength={255} placeholder="Tên hoặc email" className="min-h-11 w-full rounded-xl border border-line-strong bg-surface py-2.5 pl-10 pr-3 text-sm text-ink" /></div>
        <label className="sr-only" htmlFor="admin-user-status">Trạng thái</label>
        <select id="admin-user-status" name="status" defaultValue={status ?? ""} className="min-h-11 rounded-xl border border-line-strong bg-surface px-3 text-sm text-ink"><option value="">Mọi trạng thái</option><option value="active">Đang hoạt động</option><option value="locked">Đã khóa</option></select>
        <Button type="submit" variant="secondary" icon={<Search className="size-4" />}>Tìm kiếm</Button>
      </form>

      <div className="mt-7" aria-live="polite">
        {!result && !error && <div aria-label="Đang tải danh sách người dùng" aria-busy="true" className="space-y-3">{Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-24 w-full" />)}</div>}
        {error && <Banner tone="error" title="Không tải được người dùng" action={<Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((value) => value + 1)}>Thử lại</Button>}>{error}</Banner>}
        {result?.data.length === 0 && <EmptyState icon={<UsersRound className="size-5" />} title="Không tìm thấy tài khoản" description="Hãy thử từ khóa hoặc trạng thái khác." />}
        {result && result.data.length > 0 && <><div className="overflow-hidden rounded-3xl border border-line bg-surface"><div className="divide-y divide-line">{result.data.map((user) => <article key={user.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-bold text-ink">{user.full_name}</h2>{user.role === "admin" && <span className="inline-flex items-center gap-1 rounded-full bg-ai px-2.5 py-1 text-xs font-bold text-[#6551a3]"><ShieldCheck className="size-3.5" /> Admin</span>}<span className={`rounded-full px-2.5 py-1 text-xs font-bold ${user.status === "active" ? "bg-[#edf8f4] text-success" : "bg-danger-soft text-danger"}`}>{user.status === "active" ? "Đang hoạt động" : "Đã khóa"}</span></div><p className="mt-1 truncate text-sm text-ink-secondary">{user.email}</p><p className="mt-1 text-xs text-ink-muted">{user.email_verified_at ? "Email đã xác minh" : "Email chưa xác minh"} · ID {user.id}</p></div>{user.role === "user" ? <Button variant="secondary" size="sm" icon={user.status === "active" ? <LockKeyhole className="size-4" /> : <UnlockKeyhole className="size-4" />} onClick={() => { setActionError(null); setSelected(user); }}>{user.status === "active" ? "Khóa tài khoản" : "Mở khóa"}</Button> : <span className="text-xs text-ink-muted">Không thể đổi trạng thái admin</span>}</article>)}</div></div><div className="mt-7"><Pagination page={result.meta.current_page} lastPage={result.meta.last_page} makeHref={(nextPage) => listHref(nextPage, search, status)} /></div></>}
      </div>

      <Dialog open={Boolean(selected)} title={selected?.status === "active" ? "Khóa tài khoản này?" : "Mở khóa tài khoản này?"} description={selected?.status === "active" ? "Người dùng sẽ bị đăng xuất khỏi mọi phiên hiện có và không thể đăng nhập cho đến khi được mở khóa. Dữ liệu luyện tập vẫn được giữ nguyên." : "Người dùng có thể đăng nhập lại. Những phiên đăng nhập cũ sẽ không được khôi phục."} confirmLabel={selected?.status === "active" ? "Khóa tài khoản" : "Mở khóa"} destructive={selected?.status === "active"} busy={busy} onClose={() => { if (!busy) setSelected(null); }} onConfirm={() => { void toggleStatus(); }}>{actionError && <Banner tone="error">{actionError}</Banner>}</Dialog>
    </section>
  );
}
