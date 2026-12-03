"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./button";

export function Dialog({ open, title, description, children, confirmLabel = "Xác nhận", cancelLabel = "Hủy", destructive = false, busy = false, size = "default", onConfirm, onClose }: {
  open: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  size?: "default" | "wide";
  onConfirm?: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusableSelector = 'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])';
    const initialControl = panel?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea, select');
    const initialFocusable = panel?.querySelector<HTMLElement>(focusableSelector);
    (initialControl ?? initialFocusable)?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
      const focusable = panel?.querySelectorAll<HTMLElement>(focusableSelector);
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); previous?.focus(); };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby={description ? "dialog-description" : undefined} className={`safe-bottom max-h-[calc(100dvh-0.5rem)] w-full overflow-y-auto overscroll-contain rounded-t-3xl border border-line bg-surface p-5 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-3xl sm:p-6 ${size === "wide" ? "sm:max-w-2xl" : "sm:max-w-md"}`}>
        <div className="flex items-start justify-between gap-4">
          <div><h2 id="dialog-title" className="font-display text-2xl font-semibold text-ink">{title}</h2>{description && <p id="dialog-description" className="mt-2 text-sm leading-6 text-ink-secondary">{description}</p>}</div>
          <button type="button" onClick={onClose} aria-label="Đóng hộp thoại" className="rounded-lg p-2 text-ink-muted hover:bg-warm hover:text-ink"><X className="size-4" /></button>
        </div>
        {children && <div className="mt-5">{children}</div>}
        {onConfirm && <div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={onClose} disabled={busy}>{cancelLabel}</Button><Button variant={destructive ? "destructive" : "brand"} onClick={onConfirm} loading={busy}>{confirmLabel}</Button></div>}
      </div>
    </div>
  );
}
