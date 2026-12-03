import type { ReactNode } from "react";
import { AuthenticatedAppShell } from "@/components/auth/authenticated-shells";
export default function UserLayout({ children }: { children: ReactNode }) { return <AuthenticatedAppShell>{children}</AuthenticatedAppShell>; }
