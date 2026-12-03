import { Suspense } from "react";
import { PracticeHistoryDetail } from "@/components/practice-sessions/practice-history-detail";
import { PageSkeleton } from "@/components/ui/skeleton";

async function HistoryDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PracticeHistoryDetail sessionId={Number(id)} />;
}

export default function HistoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageSkeleton />}><HistoryDetailRoute params={params} /></Suspense>;
}
