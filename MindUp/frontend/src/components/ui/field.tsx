import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

type FieldFrameProps = { id: string; label: string; hint?: string; error?: string; optional?: boolean; children: ReactNode };

function FieldFrame({ id, label, hint, error, optional, children }: FieldFrameProps) {
  const descriptionId = hint || error ? `${id}-description` : undefined;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold text-ink">{label}</label>
        {optional && <span className="text-xs text-ink-muted">Không bắt buộc</span>}
      </div>
      {children}
      {(error || hint) && <p id={descriptionId} className={`mt-1.5 text-xs leading-5 ${error ? "font-semibold text-danger" : "text-ink-muted"}`} role={error ? "alert" : undefined}>{error ?? hint}</p>}
    </div>
  );
}

export type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & { id: string; label: string; hint?: string; error?: string; optional?: boolean };

export function Field({ id, label, hint, error, optional, className = "", ...props }: FieldProps) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} optional={optional}>
      <input {...props} id={id} name={props.name ?? id} aria-invalid={Boolean(error)} aria-describedby={hint || error ? `${id}-description` : undefined} className={`min-h-11 w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-ink shadow-sm transition-colors placeholder:text-ink-muted/75 disabled:bg-warm disabled:text-ink-muted ${error ? "border-danger" : "border-line-strong hover:border-ink-muted focus:border-brand"} ${className}`} />
    </FieldFrame>
  );
}

export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & { id: string; label: string; hint?: string; error?: string; optional?: boolean };

export function Textarea({ id, label, hint, error, optional, className = "", ...props }: TextareaProps) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} optional={optional}>
      <textarea {...props} id={id} name={props.name ?? id} aria-invalid={Boolean(error)} aria-describedby={hint || error ? `${id}-description` : undefined} className={`min-h-32 w-full resize-y rounded-xl border bg-surface px-3.5 py-3 text-sm leading-6 text-ink shadow-sm transition-colors placeholder:text-ink-muted/75 ${error ? "border-danger" : "border-line-strong hover:border-ink-muted focus:border-brand"} ${className}`} />
    </FieldFrame>
  );
}
