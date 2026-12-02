import { Suspense } from "react";
import { PersonalPracticeContentForm } from "@/components/practice-contents/personal-practice-content-form";
import { PageSkeleton } from "@/components/ui/skeleton";

async function EditRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PersonalPracticeContentForm contentId={Number(id)} />;
}

export default function EditPersonalPracticeContentPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditRoute params={params} />
    </Suspense>
  );
}
