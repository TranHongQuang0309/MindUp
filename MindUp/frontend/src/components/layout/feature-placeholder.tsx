import type { ReactNode } from "react";
import { EmptyState } from "@/components/ui/empty-state";

export function FeaturePlaceholder({ eyebrow, title, description, icon }: { eyebrow: string; title: string; description: string; icon?: ReactNode }) {
  return <section><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-coral">{eyebrow}</p><h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em] text-ink">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-ink-secondary">{description}</p><div className="mt-8"><EmptyState title="Giao diện đang được kết nối" description="Shell và xác thực đã dùng API thật. Dữ liệu nghiệp vụ của màn hình này sẽ được tích hợp ở giai đoạn frontend tiếp theo; hiện không hiển thị dữ liệu mô phỏng." icon={icon}/></div></section>;
}
