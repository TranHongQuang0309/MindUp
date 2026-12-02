import { Suspense } from "react";
import { PracticeContentList } from "@/components/practice-contents/practice-content-list";
import { PageSkeleton } from "@/components/ui/skeleton";

export default function PersonalContentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PracticeContentList mode="personal" />
    </Suspense>
  );
}
