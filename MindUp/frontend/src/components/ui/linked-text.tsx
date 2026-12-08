import type { ReactNode } from "react";

const urlPattern = /(https?:\/\/[^\s]+)/g;

export function LinkedText({ children, className = "" }: { children: string; className?: string }) {
  const parts = children.split(urlPattern);

  return (
    <p className={`whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${className}`}>
      {parts.map((part, index): ReactNode => part.match(/^https?:\/\//) ? (
        <a
          key={`${part}-${index}`}
          href={part}
          target="_blank"
          rel="noreferrer"
          className="break-all font-semibold text-brand underline decoration-brand/35 underline-offset-2 hover:decoration-brand"
        >
          {part}
        </a>
      ) : part)}
    </p>
  );
}
