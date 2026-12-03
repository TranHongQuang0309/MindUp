import { Suspense } from "react";
import { AdminPracticeContents } from "@/components/admin/admin-practice-contents";
import { PageSkeleton } from "@/components/ui/skeleton";

export default function AdminContentsPage() {
  return <Suspense fallback={<PageSkeleton />}><AdminPracticeContents /></Suspense>;
}
