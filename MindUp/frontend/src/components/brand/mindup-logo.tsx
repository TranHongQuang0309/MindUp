import { NavigationGuardLink } from "@/components/navigation-guard";

type MindUpLogoProps = {
  compact?: boolean;
};

export function MindUpLogo({ compact = false }: MindUpLogoProps) {
  return (
    <NavigationGuardLink
      href="/"
      className="inline-flex items-center gap-2.5 rounded-xl"
      aria-label="MindUp — về trang chủ"
    >
      <svg
        aria-hidden="true"
        className="size-10 shrink-0"
        viewBox="0 0 40 40"
        fill="none"
      >
        <rect width="40" height="40" rx="12" fill="var(--brand)" />
        <path
          d="M10.5 27.5C10.5 19.7 16.1 14.2 23 13.2"
          stroke="#FBF8F2"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M15.7 29.2C17.5 22.2 22.4 18.2 29.2 17"
          stroke="#9BDED7"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="27.7" cy="11.4" r="3.5" fill="var(--coral)" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-xl font-extrabold tracking-[-0.04em] text-ink">
          Mind<span className="text-brand">Up</span>
        </span>
        {!compact && (
          <span className="mt-1 hidden text-[10px] font-semibold tracking-[0.08em] text-ink-muted uppercase sm:block">
            Studio luyện tập lập luận
          </span>
        )}
      </span>
    </NavigationGuardLink>
  );
}
