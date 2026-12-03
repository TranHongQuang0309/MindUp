import { Suspense } from "react";
import { PracticeContentDetail } from "@/components/practice-contents/practice-content-detail";
import { PageSkeleton } from "@/components/ui/skeleton";

async function DetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PracticeContentDetail contentId={Number(id)} mode="personal" />;
}

export default function PersonalPracticeContentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DetailRoute params={params} />
    </Suspense>
  );
}
