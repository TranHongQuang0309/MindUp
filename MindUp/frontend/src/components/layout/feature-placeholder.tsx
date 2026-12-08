import type { ReactNode } from "react";
import { EmptyState } from "@/components/ui/empty-state";

export function FeaturePlaceholder({ eyebrow, title, description, icon }: { eyebrow: string; title: string; description: string; icon?: ReactNode }) {
  return (
    <section>
      <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-coral">{eyebrow}</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-[-0.04em] text-ink">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-secondary">{description}</p>
      <div className="mt-8">
        <EmptyState title="Tính năng này đang được hoàn thiện" description="MindUp đang chuẩn bị trải nghiệm này. Bạn có thể quay lại sau hoặc chọn một mục khác trong thanh điều hướng." icon={icon} />
      </div>
    </section>
  );
}
