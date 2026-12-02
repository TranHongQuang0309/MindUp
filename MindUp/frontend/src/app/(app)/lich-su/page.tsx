import { Suspense } from "react";
import { PracticeHistoryList } from "@/components/practice-sessions/practice-history-list";
import { PageSkeleton } from "@/components/ui/skeleton";

export default function HistoryPage() {
  return <Suspense fallback={<PageSkeleton />}><PracticeHistoryList /></Suspense>;
}
