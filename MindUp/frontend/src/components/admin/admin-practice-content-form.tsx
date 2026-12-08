"use client";

import { useState, type FormEvent } from "react";
import { PracticeContentClassificationFields } from "@/components/practice-contents/practice-content-classification-fields";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/field";
import { adminApi } from "@/lib/admin/admin-api";
import type { AdminContentInput, AdminPracticeContent } from "@/lib/admin/types";
import { ApiError, type ValidationErrors } from "@/lib/api/client";
import { ContentQualityChecklist } from "./content-quality-checklist";

type Values = { title: string; description: string; guidance: string };

type AdminPracticeContentFormProps = {
  content?: AdminPracticeContent;
  onCancel: () => void;
  onBusyChange?: (busy: boolean) => void;
  onSaved: (content: AdminPracticeContent, message?: string) => void;
};

function messageFor(error: unknown) {
  if (!(error instanceof ApiError)) return "Không thể lưu nội dung dùng chung.";
  if (error.status === 401) return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (error.status === 403) return "Tài khoản hiện tại không có quyền quản trị nội dung.";
  return error.message;
}

export function AdminPracticeContentForm({ content, onCancel, onBusyChange, onSaved }: AdminPracticeContentFormProps) {
  const [values, setValues] = useState<Values>({
    title: content?.title ?? "",
    description: content?.description ?? "",
    guidance: content?.guidance ?? "",
  });
  const [topicIds, setTopicIds] = useState<number[]>(content?.topics?.filter((topic) => topic.status === "active").map((topic) => topic.id) ?? []);
  const [structureId, setStructureId] = useState<number | null>(content?.argument_structure?.status === "active" ? content.argument_structure.id : null);
  const [qualityConfirmed, setQualityConfirmed] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  function setValue(field: keyof Values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: [] }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setMessage("");
    if (structureId === null) {
      setErrors({ argument_structure_id: ["Vui lòng chọn một cấu trúc lập luận."] });
      return;
    }

    setBusy(true);
    onBusyChange?.(true);
    const input: AdminContentInput = {
      ...values,
      guidance: values.guidance.trim(),
      topic_ids: topicIds,
      argument_structure_id: structureId,
      quality_confirmed: qualityConfirmed,
    };

    try {
      const response = content
        ? await adminApi.updateContent(content.id, input)
        : await adminApi.createContent(input);
      onSaved(response.data, response.message);
    } catch (requestError) {
      if (requestError instanceof ApiError) setErrors(requestError.errors);
      setMessage(messageFor(requestError));
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return (
    <>
      {message && <div className="mb-5"><Banner tone="error">{message}</Banner></div>}
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field id="admin-content-title" label="Tiêu đề" value={values.title} onChange={(event) => setValue("title", event.target.value)} error={errors.title?.[0]} hint="20–150 ký tự; diễn đạt trung lập và có thể lập luận từ nhiều hướng." minLength={20} maxLength={150} required disabled={busy} />
        <Textarea id="admin-content-description" label="Mô tả bối cảnh" value={values.description} onChange={(event) => setValue("description", event.target.value)} error={errors.description?.[0]} hint="100–600 ký tự; cung cấp bối cảnh trung lập, không đặt URL trong phần này." minLength={100} maxLength={600} required disabled={busy} />
        <Textarea id="admin-content-guidance" label="Gợi ý tìm hiểu" value={values.guidance} onChange={(event) => setValue("guidance", event.target.value)} error={errors.guidance?.[0]} hint="Gợi ý các khía cạnh cần cân nhắc, không đưa sẵn kết luận hoặc URL nguồn." maxLength={5000} required disabled={busy} />
        <PracticeContentClassificationFields topicIds={topicIds} structureId={structureId} onTopicIdsChange={setTopicIds} onStructureIdChange={setStructureId} disabled={busy} maxTopics={3} required errors={{ topics: errors.topic_ids?.[0] ?? errors["topic_ids.0"]?.[0], structure: errors.argument_structure_id?.[0] }} />
        <ContentQualityChecklist confirmed={qualityConfirmed} onConfirmedChange={setQualityConfirmed} disabled={busy} error={errors.quality_confirmed?.[0]} />
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" disabled={busy} onClick={onCancel}>Hủy</Button>
          <Button type="submit" variant="primary" loading={busy}>{content ? "Lưu thay đổi" : "Tạo nội dung"}</Button>
        </div>
      </form>
    </>
  );
}
