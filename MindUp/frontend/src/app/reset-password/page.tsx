import { ResetPasswordForm } from "@/components/auth/auth-forms";
export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; email?: string }> }) { const params = await searchParams; return <ResetPasswordForm token={params.token} email={params.email} />; }
