"use client";

import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type ToastTone = "success" | "info" | "error";
type ToastItem = { id: number; tone: ToastTone; message: string };
type ToastContextValue = { pushToast: (message: string, tone?: ToastTone) => void };
const ToastContext = createContext<ToastContextValue | null>(null);
const toneStyles: Record<ToastTone, string> = { success: "border-[#9dd6c7] text-success", info: "border-brand-border text-brand", error: "border-[#efb8b1] text-danger" };
const toneIcons = { success: CheckCircle2, info: Info, error: TriangleAlert };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const dismiss = useCallback((id: number) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const pushToast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = Date.now() + Math.random();
    setItems((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => dismiss(id), 4500);
  }, [dismiss]);
  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" aria-atomic="false" className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-stretch gap-2 sm:left-auto sm:w-[24rem]">
        {items.map((item) => {
          const Icon = toneIcons[item.tone];
          return <div key={item.id} role="status" className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-surface p-4 text-sm shadow-xl ${toneStyles[item.tone]}`}><Icon className="mt-0.5 size-4 shrink-0" /><p className="flex-1 leading-5 text-ink">{item.message}</p><button type="button" onClick={() => dismiss(item.id)} aria-label="Đóng thông báo" className="rounded-md p-1 text-ink-muted hover:bg-warm"><X className="size-4" /></button></div>;
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
