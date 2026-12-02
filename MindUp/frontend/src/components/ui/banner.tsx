import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

type BannerTone = "info" | "success" | "warning" | "error";
const styles: Record<BannerTone, string> = {
  info: "border-brand-border bg-brand-soft text-brand-hover",
  success: "border-[#9dd6c7] bg-[#edf8f4] text-success",
  warning: "border-[#e4cf86] bg-[#fff8dc] text-warning",
  error: "border-[#efb8b1] bg-danger-soft text-danger",
};
const icons = { info: Info, success: CheckCircle2, warning: TriangleAlert, error: AlertCircle };

export function Banner({ tone = "info", title, children, action }: { tone?: BannerTone; title?: string; children: ReactNode; action?: ReactNode }) {
  const Icon = icons[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-2xl border p-4 ${styles[tone]}`}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 text-sm leading-6">{title && <p className="font-extrabold">{title}</p>}<div>{children}</div></div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
