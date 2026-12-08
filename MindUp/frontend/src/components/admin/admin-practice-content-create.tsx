"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { AdminPracticeContentForm } from "./admin-practice-content-form";

export function AdminPracticeContentCreate() {
  const router = useRouter();
  const { pushToast } = useToast();

  return (
    <section className="mx-auto max-w-3xl">
      <Link href="/quan-tri/noi-dung" className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-brand hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Quay lại
      </Link>
      <div className="paper-shadow mt-4 rounded-[2rem] border border-line bg-surface p-6 sm:p-9">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">Thư viện dùng chung</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">Tạo nội dung mới</h1>
        <p className="mt-3 text-sm leading-6 text-ink-secondary">Bổ sung một chủ đề đã được kiểm duyệt để mọi người cùng lựa chọn và luyện tập.</p>
        <div className="mt-7">
          <AdminPracticeContentForm
            onCancel={() => router.push("/quan-tri/noi-dung")}
            onSaved={(_, message) => {
              pushToast(message ?? "Đã tạo nội dung dùng chung.");
              router.push("/quan-tri/noi-dung");
            }}
          />
        </div>
      </div>
    </section>
  );
}
