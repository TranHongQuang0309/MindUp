"use client";

import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { practiceContentApi } from "@/lib/practice-contents/practice-content-api";
import type { ArgumentStructure, Topic } from "@/lib/practice-contents/types";

export function PracticeContentClassificationFields({ topicIds, structureId, onTopicIdsChange, onStructureIdChange, disabled, errors, maxTopics = 10, required = false }: {
  topicIds: number[];
  structureId: number | null;
  onTopicIdsChange: (ids: number[]) => void;
  onStructureIdChange: (id: number | null) => void;
  disabled?: boolean;
  errors?: { topics?: string; structure?: string };
  maxTopics?: number;
  required?: boolean;
}) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [structures, setStructures] = useState<ArgumentStructure[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([practiceContentApi.listTopics(), practiceContentApi.listArgumentStructures()])
      .then(([topicResponse, structureResponse]) => {
        if (!active) return;
        setTopics(topicResponse.data);
        setStructures(structureResponse.data);
        setLoadError(null);
      })
      .catch(() => { if (active) setLoadError("Không thể tải chủ đề và cấu trúc lập luận."); });
    return () => { active = false; };
  }, []);

  function toggleTopic(id: number) {
    onTopicIdsChange(topicIds.includes(id) ? topicIds.filter((topicId) => topicId !== id) : [...topicIds, id]);
  }

  return <div className="space-y-5 rounded-2xl border border-line bg-warm/35 p-4 sm:p-5">
    <div><h2 className="font-display text-xl font-semibold text-ink">Phân loại và hướng dẫn</h2><p className="mt-1 text-xs leading-5 text-ink-muted">Chọn tối đa {maxTopics} chủ đề và một cấu trúc phù hợp.{required ? " Đây là thông tin bắt buộc." : " Bạn có thể để trống."}</p></div>
    {loadError && <Banner tone="error">{loadError}</Banner>}
    <fieldset disabled={disabled || Boolean(loadError)}><legend className="text-sm font-bold text-ink">Chủ đề</legend>{topics.length > 0 ? <div className="mt-2 flex flex-wrap gap-2">{topics.map((topic) => { const selected = topicIds.includes(topic.id); return <label key={topic.id} className={`cursor-pointer rounded-full border px-3 py-2 text-xs font-bold transition-colors ${selected ? "border-brand bg-brand text-white" : "border-line-strong bg-surface text-ink-secondary hover:border-brand"}`}><input type="checkbox" className="sr-only" checked={selected} disabled={!selected && topicIds.length >= maxTopics} onChange={() => toggleTopic(topic.id)} />{topic.name}</label>; })}</div> : !loadError && <p className="mt-2 text-sm text-ink-muted">Chưa có chủ đề đang hoạt động.</p>}{errors?.topics && <p className="mt-2 text-xs font-semibold text-danger">{errors.topics}</p>}</fieldset>
    <div><label htmlFor="argument-structure" className="text-sm font-bold text-ink">Cấu trúc lập luận</label><select id="argument-structure" value={structureId ?? ""} disabled={disabled || Boolean(loadError)} onChange={(event) => onStructureIdChange(event.target.value ? Number(event.target.value) : null)} className="mt-2 min-h-11 w-full rounded-xl border border-line-strong bg-surface px-3 text-sm text-ink"><option value="">{required ? "Chọn cấu trúc lập luận" : "Không sử dụng cấu trúc"}</option>{structures.map((structure) => <option key={structure.id} value={structure.id}>{structure.name}</option>)}</select>{errors?.structure && <p className="mt-2 text-xs font-semibold text-danger">{errors.structure}</p>}{structureId && <p className="mt-2 text-xs leading-5 text-ink-muted">{structures.find((structure) => structure.id === structureId)?.description ?? "Cấu trúc sẽ được hiển thị thành từng bước khi luyện tập."}</p>}</div>
  </div>;
}
