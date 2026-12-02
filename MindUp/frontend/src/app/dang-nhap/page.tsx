import { LoginForm } from "@/components/auth/auth-forms";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; registered?: string; reset?: string }> }) {
  const params = await searchParams;
  return <LoginForm next={params.next} registered={params.registered === "1"} passwordReset={params.reset === "1"} />;
}
