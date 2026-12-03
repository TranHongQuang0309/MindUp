import { Suspense } from "react";
import { PracticeSessionWorkspace } from "@/components/practice-sessions/practice-session-workspace";
import { PageSkeleton } from "@/components/ui/skeleton";

async function SessionRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PracticeSessionWorkspace sessionId={Number(id)} />;
}

export default function PracticeSessionPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<PageSkeleton />}><SessionRoute params={params} /></Suspense>;
}
