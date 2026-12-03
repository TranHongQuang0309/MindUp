import { ArrowRight, CalendarClock, LockKeyhole, UsersRound } from "lucide-react";
import Link from "next/link";
import type { PracticeContent } from "@/lib/practice-contents/types";

const scopeLabels = {
  shared: { label: "Dùng chung", icon: UsersRound, style: "bg-brand-soft text-brand" },
  private: { label: "Của bạn", icon: LockKeyhole, style: "bg-butter/70 text-butter-ink" },
};

const formatUpdatedAt = (value: string) => new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "medium",
}).format(new Date(value));

export function PracticeContentCard({
  content,
  detailBasePath,
  showStatus = false,
  actionLabel = "Xem chi tiết",
}: {
  content: PracticeContent;
  detailBasePath: string;
  showStatus?: boolean;
  actionLabel?: string;
}) {
  const scope = scopeLabels[content.scope];
  const ScopeIcon = scope.icon;

  return (
    <article className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-5 shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-brand-border hover:shadow-lg">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${scope.style}`}>
          <ScopeIcon className="size-3.5" aria-hidden="true" />
          {scope.label}
        </span>
        {showStatus && (
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${content.status === "available" ? "bg-[#edf8f4] text-success" : "bg-warm text-ink-muted"}`}>
            {content.status === "available" ? "Đang sử dụng" : "Đã ngừng sử dụng"}
          </span>
        )}
      </div>

      {(content.topics?.length ?? 0) > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{content.topics?.map((topic) => <span key={topic.id} className="rounded-full bg-subtle px-2.5 py-1 text-[11px] font-bold text-ink-secondary">{topic.name}</span>)}</div>}

      <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-ink">
        {content.title}
      </h2>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-ink-secondary">
        {content.description}
      </p>
      {content.argument_structure && <p className="mt-3 text-xs font-semibold text-brand">Gợi ý cấu trúc: {content.argument_structure.name}</p>}
      <p className="mt-4 text-xs text-ink-muted">
        Tạo bởi <span className="font-bold text-ink-secondary">{content.creator.full_name}</span>
      </p>
      {showStatus && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-ink-muted">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          Cập nhật {formatUpdatedAt(content.updated_at)}
        </p>
      )}

      <Link
        href={`${detailBasePath}/${content.id}`}
        className="mt-5 inline-flex min-h-11 items-center justify-between gap-3 rounded-xl border border-line-strong px-4 text-sm font-bold text-ink transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand"
        aria-label={`${actionLabel}: ${content.title}`}
      >
        {actionLabel}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </article>
  );
}
