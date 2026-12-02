import { Suspense } from "react";
import { PracticeStartPanel } from "@/components/practice-sessions/practice-start-panel";
import { PageSkeleton } from "@/components/ui/skeleton";

async function StartRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PracticeStartPanel initialContentId={Number(id)} />;
}

export default function PracticeStartPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageSkeleton />}><StartRoute params={params} /></Suspense>;
}
