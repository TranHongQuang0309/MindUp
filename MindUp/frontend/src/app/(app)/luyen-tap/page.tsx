import { Suspense } from "react";
import { PracticeContentList } from "@/components/practice-contents/practice-content-list";
import { PageSkeleton } from "@/components/ui/skeleton";

export default function PracticePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PracticeContentList mode="available" />
    </Suspense>
  );
}
