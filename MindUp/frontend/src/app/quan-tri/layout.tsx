import type { ReactNode } from "react";
import { AuthenticatedAdminShell } from "@/components/auth/authenticated-shells";
export default function AdminLayout({ children }: { children: ReactNode }) { return <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>; }
