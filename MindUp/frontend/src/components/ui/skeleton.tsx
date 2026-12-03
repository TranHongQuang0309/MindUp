export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-[#e8e2d7] ${className}`} />;
}

export function PageSkeleton() {
  return <div aria-busy="true" aria-label="Đang tải nội dung" className="space-y-4"><Skeleton className="h-8 w-52" /><Skeleton className="h-4 w-full max-w-md" /><div className="grid gap-4 pt-4 md:grid-cols-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div></div>;
}
