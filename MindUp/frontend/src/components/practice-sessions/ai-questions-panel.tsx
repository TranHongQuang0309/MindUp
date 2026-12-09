"use client";

import {
  ArrowRight,
  MessageCircleQuestion,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ApiError } from "@/lib/api/client";
import { aiFeedbackApi } from "@/lib/practice-sessions/ai-feedback-api";
import { argumentVersionApi } from "@/lib/practice-sessions/argument-version-api";
import type {
  AiFeedback,
  ArgumentVersion,
} from "@/lib/practice-sessions/types";

export function AiQuestionsPanel({
  sessionId,
  onChooseQuestion,
}: {
  sessionId: number;
  onChooseQuestion?: (question: string) => void;
}) {
  const [versions, setVersions] = useState<ArgumentVersion[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [feedbackState, setFeedbackState] = useState<{
    versionId: number;
    feedback: AiFeedback | null;
    error: string | null;
  }>({ versionId: 0, feedback: null, error: null });
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const feedbackRequestEpoch = useRef(0);

  useEffect(() => {
    let active = true;
    argumentVersionApi
      .list(sessionId, 1, 50)
      .then((response) => {
        if (!active) return;
        setVersions(response.data);
        setSelectedId(response.data[0]?.id ?? null);
        setLoading(false);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setLoadError(
            requestError instanceof ApiError
              ? requestError.message
              : "Không thể tải các phiên bản.",
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    const requestEpoch = ++feedbackRequestEpoch.current;
    aiFeedbackApi
      .get(sessionId, selectedId)
      .then((response) => {
        if (active && requestEpoch === feedbackRequestEpoch.current)
          setFeedbackState({
            versionId: selectedId,
            feedback: response.data,
            error: null,
          });
      })
      .catch((requestError: unknown) => {
        if (!active || requestEpoch !== feedbackRequestEpoch.current) return;
        setFeedbackState({
          versionId: selectedId,
          feedback: null,
          error:
            requestError instanceof ApiError && requestError.status === 404
              ? null
              : requestError instanceof ApiError
                ? requestError.message
                : "Không thể tải câu hỏi gợi mở.",
        });
      });
    return () => {
      active = false;
    };
  }, [selectedId, sessionId]);

  useEffect(() => {
    const current =
      feedbackState.versionId === selectedId ? feedbackState.feedback : null;
    if (
      !selectedId ||
      !current ||
      !["pending", "processing"].includes(current.status)
    )
      return;
    let active = true;
    const interval = window.setInterval(() => {
      aiFeedbackApi
        .get(sessionId, selectedId)
        .then((response) => {
          if (active)
            setFeedbackState({
              versionId: selectedId,
              feedback: response.data,
              error: null,
            });
        })
        .catch(() => undefined);
    }, 2500);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [feedbackState, selectedId, sessionId]);

  async function requestQuestions() {
    if (!selectedId || requesting) return;
    const requestEpoch = ++feedbackRequestEpoch.current;
    setRequesting(true);
    try {
      const response = await aiFeedbackApi.request(sessionId, selectedId);
      if (requestEpoch === feedbackRequestEpoch.current)
        setFeedbackState({
          versionId: selectedId,
          feedback: response.data,
          error: null,
        });
    } catch (requestError) {
      if (requestEpoch === feedbackRequestEpoch.current) {
        setFeedbackState({
          versionId: selectedId,
          feedback: null,
          error:
            requestError instanceof ApiError
              ? (requestError.errors.feedback?.[0] ?? requestError.message)
              : "Không thể tạo câu hỏi gợi mở lúc này.",
        });
      }
    } finally {
      setRequesting(false);
    }
  }

  if (loading)
    return (
      <p className="text-sm text-ink-muted">Đang mở các phiên bản đã lưu…</p>
    );
  if (loadError) return <Banner tone="error">{loadError}</Banner>;
  if (versions.length === 0)
    return (
      <EmptyState
        icon={<MessageCircleQuestion className="size-5" />}
        title="Hãy lưu một phiên bản trước"
        description="Câu hỏi gợi mở dựa trên nội dung đã lưu, không dựa trên phần đang soạn dở."
      />
    );

  const selected =
    versions.find((version) => version.id === selectedId) ?? versions[0];
  const feedback =
    feedbackState.versionId === selectedId ? feedbackState.feedback : null;
  const error =
    feedbackState.versionId === selectedId ? feedbackState.error : null;
  const processing =
    feedback && ["pending", "processing"].includes(feedback.status);

  return (
    <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="space-y-2">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.16em] text-brand">
          Chọn một bản đã lưu
        </p>
        {versions.map((version) => (
          <button
            key={version.id}
            type="button"
            onClick={() => setSelectedId(version.id)}
            className={`w-full rounded-2xl border p-4 text-left ${selectedId === version.id ? "border-[#a99ad8] bg-ai" : "border-line bg-surface hover:border-[#c8bee8]"}`}
          >
            <span className="font-bold text-ink">
              Bản {version.version_number}
            </span>
            <span className="mt-1 block line-clamp-2 text-xs leading-5 text-ink-muted">
              {version.body_snapshot || "Bản ghi âm"}
            </span>
          </button>
        ))}
      </aside>

      <section className="rounded-3xl border border-[#d4cbed] bg-ai/65 p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#67559c]">
              Dựa trên Bản {selected.version_number}
            </p>
            <h2 className="mt-2 max-w-xl font-display text-3xl font-semibold leading-[1.25] text-ink">
              Thử nhìn theo một hướng khác
            </h2>
          </div>
          {!feedback && (
            <Button
              icon={<Sparkles className="size-4" />}
              loading={requesting}
              onClick={() => {
                void requestQuestions();
              }}
            >
              Gợi mở cho bản này
            </Button>
          )}
        </div>

        {error && (
          <div className="mt-5">
            <Banner tone="error">{error}</Banner>
          </div>
        )}
        {processing && (
          <div className="mt-5">
            <Banner tone="info">
              MindUp đang đọc lại phiên bản và chuẩn bị ba câu hỏi…
            </Banner>
          </div>
        )}
        {feedback?.status === "failed" && (
          <div className="mt-5">
            <Banner
              tone="error"
              action={
                feedback.error?.retryable ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<RefreshCw className="size-4" />}
                    onClick={() => {
                      void requestQuestions();
                    }}
                  >
                    Thử lại
                  </Button>
                ) : undefined
              }
            >
              {feedback.error?.message ?? "Chưa thể tạo câu hỏi lúc này."}
            </Banner>
          </div>
        )}
        {feedback?.status === "completed" && feedback.questions && (
          <ol className="mt-6 space-y-3">
            {feedback.questions.map((question, index) => (
              <li
                key={`${feedback.id}-${index}`}
                className="rounded-2xl border border-white/80 bg-white/75 p-5 shadow-sm"
              >
                <div className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#7865ad] text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-reading text-[1.03rem] leading-7 text-ink">
                      {question}
                    </p>
                    {onChooseQuestion && (
                      <Button
                        className="mt-4"
                        variant="secondary"
                        size="sm"
                        icon={<ArrowRight className="size-4" />}
                        onClick={() => onChooseQuestion(question)}
                      >
                        Lập luận theo hướng này
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
        {!feedback && !error && (
          <p className="mt-6 max-w-xl text-sm leading-7 text-ink-secondary">
            MindUp sẽ đặt câu hỏi để bạn tự mở rộng lập luận từ phiên bản này.
          </p>
        )}
      </section>
    </div>
  );
}
