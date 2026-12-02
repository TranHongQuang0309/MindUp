import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "brand" | "primary" | "secondary" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  brand: "bg-brand text-white hover:bg-brand-hover",
  primary: "bg-coral text-white hover:bg-coral-hover",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-warm",
  ghost: "bg-transparent text-ink-secondary hover:bg-warm hover:text-ink",
  destructive: "bg-danger text-white hover:bg-danger-hover",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 py-2 text-xs",
  md: "min-h-11 px-4 py-2.5 text-sm",
  lg: "min-h-12 px-5 py-3 text-sm",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
};

export function Button({ variant = "brand", size = "md", loading = false, icon, children, className = "", disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold shadow-sm transition-[color,background-color,transform,box-shadow] duration-200 ease-out hover:-translate-y-px disabled:pointer-events-none disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
