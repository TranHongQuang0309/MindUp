import { Suspense } from "react";
import { AdminUsers } from "@/components/admin/admin-users";
import { PageSkeleton } from "@/components/ui/skeleton";

export default function AdminUsersPage() {
  return <Suspense fallback={<PageSkeleton />}><AdminUsers /></Suspense>;
}
