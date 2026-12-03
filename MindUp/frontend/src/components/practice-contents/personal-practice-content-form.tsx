"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { PageSkeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { ApiError, type ValidationErrors } from "@/lib/api/client";
import { practiceContentApi } from "@/lib/practice-contents/practice-content-api";
import { PracticeContentClassificationFields } from "./practice-content-classification-fields";

type FormValues = { title: string; description: string; guidance: string };
const emptyValues: FormValues = { title: "", description: "", guidance: "" };
const fieldError = (errors: ValidationErrors, field: keyof FormValues) => errors[field]?.[0];

export function PersonalPracticeContentForm({ contentId }: { contentId?: number }) {
  const editing = contentId !== undefined;
  const router = useRouter();
  const { pushToast } = useToast();
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [loaded, setLoaded] = useState(!editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [topicIds, setTopicIds] = useState<number[]>([]);
  const [structureId, setStructureId] = useState<number | null>(null);

  useEffect(() => {
    if (!editing || !contentId) return;
    let active = true;
    practiceContentApi.getPersonal(contentId)
      .then((response) => {
        if (!active) return;
        setValues({
          title: response.data.title,
          description: response.data.description,
          guidance: response.data.guidance ?? "",
        });
        setTopicIds(response.data.topics?.filter((topic) => topic.status === "active").map((topic) => topic.id) ?? []);
        setStructureId(response.data.argument_structure?.status === "active" ? response.data.argument_structure.id : null);
        setLoaded(true);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setLoadError(requestError instanceof ApiError && requestError.status === 404
          ? "Không tìm thấy nội dung này hoặc bạn không có quyền chỉnh sửa."
          : requestError instanceof ApiError ? requestError.message : "Không thể tải nội dung.");
        setLoaded(true);
      });
    return () => { active = false; };
  }, [contentId, editing]);

  const setValue = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: [] }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");
    const input = {
      title: values.title,
      description: values.description,
      guidance: values.guidance === "" ? null : values.guidance,
      topic_ids: topicIds,
      argument_structure_id: structureId,
    };
    try {
      const response = editing && contentId
        ? await practiceContentApi.updatePersonal(contentId, input)
        : await practiceContentApi.createPersonal(input);
      pushToast(response.message ?? (editing ? "Đã cập nhật nội dung." : "Đã tạo nội dung."));
      router.push(`/noi-dung-cua-toi/${response.data.id}`);
    } catch (requestError) {
      if (requestError instanceof ApiError) {
        setErrors(requestError.errors);
        setMessage(requestError.status === 404 ? "Nội dung không tồn tại hoặc bạn không có quyền chỉnh sửa." : requestError.message);
      } else {
        setMessage("Không thể lưu nội dung lúc này.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) return <PageSkeleton />;
  if (loadError) return <Banner tone="error" title="Không thể mở nội dung">{loadError}</Banner>;

  return (
    <section className="mx-auto max-w-3xl">
      <Link href={editing && contentId ? `/noi-dung-cua-toi/${contentId}` : "/noi-dung-cua-toi"} className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-brand hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> Quay lại
      </Link>
      <div className="paper-shadow mt-4 rounded-[2rem] border border-line bg-surface p-6 sm:p-9">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">Nội dung cá nhân</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink">{editing ? "Chỉnh sửa nội dung" : "Tạo nội dung mới"}</h1>
        <p className="mt-3 text-sm leading-6 text-ink-secondary">Tạo một chủ đề riêng để luyện tập theo góc nhìn và mục tiêu của bạn.</p>
        {message && <div className="mt-5"><Banner tone="error">{message}</Banner></div>}
        <form onSubmit={submit} noValidate className="mt-7 space-y-5">
          <Field id="content-title" label="Tiêu đề" value={values.title} onChange={(event) => setValue("title", event.target.value)} error={fieldError(errors, "title")} maxLength={255} disabled={busy} required />
          <Textarea id="content-description" label="Mô tả" value={values.description} onChange={(event) => setValue("description", event.target.value)} error={fieldError(errors, "description")} maxLength={10000} disabled={busy} required className="min-h-44" />
          <Textarea id="content-guidance" label="Gợi ý triển khai" value={values.guidance} onChange={(event) => setValue("guidance", event.target.value)} error={fieldError(errors, "guidance")} hint="Có thể để trống; đây là gợi ý tham khảo, không phải dàn ý bắt buộc." maxLength={5000} disabled={busy} optional />
          <PracticeContentClassificationFields topicIds={topicIds} structureId={structureId} onTopicIdsChange={setTopicIds} onStructureIdChange={setStructureId} disabled={busy} errors={{ topics: errors.topic_ids?.[0] ?? errors["topic_ids.0"]?.[0], structure: errors.argument_structure_id?.[0] }} />
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Link href={editing && contentId ? `/noi-dung-cua-toi/${contentId}` : "/noi-dung-cua-toi"} aria-disabled={busy} className={`inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong bg-surface px-4 text-sm font-bold text-ink hover:bg-warm ${busy ? "pointer-events-none opacity-55" : ""}`}>Hủy</Link>
            <Button type="submit" variant="primary" loading={busy}>{editing ? "Lưu thay đổi" : "Tạo nội dung"}</Button>
          </div>
        </form>
      </div>
    </section>
  );
}
