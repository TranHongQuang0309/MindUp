"use client";

import { BookOpenText, Dices, FolderHeart, Plus, RefreshCw, Tags } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { practiceContentApi } from "@/lib/practice-contents/practice-content-api";
import type { PaginatedResponse, PracticeContent, Topic } from "@/lib/practice-contents/types";
import { PracticeContentCard } from "./practice-content-card";

type ListMode = "available" | "personal";

const copy = {
  available: {
    eyebrow: "Bắt đầu từ một góc nhìn",
    title: "Chọn nội dung luyện tập",
    description: "Khám phá nội dung dùng chung và những chủ đề cá nhân đang khả dụng của bạn.",
    emptyTitle: "Chưa có nội dung để luyện tập",
    emptyDescription: "Nội dung dùng chung hoặc nội dung cá nhân khả dụng sẽ xuất hiện tại đây.",
    detailBasePath: "/luyen-tap",
  },
  personal: {
    eyebrow: "Thư viện cá nhân",
    title: "Nội dung của tôi",
    description: "Xem các chủ đề riêng bạn đã tạo, bao gồm cả nội dung đang dùng và đã tạm ngừng.",
    emptyTitle: "Bạn chưa có nội dung riêng",
    emptyDescription: "Khi bạn tạo nội dung luyện tập cá nhân, nội dung đó sẽ xuất hiện tại đây.",
    detailBasePath: "/noi-dung-cua-toi",
  },
};

const parsePage = (value: string | null) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
};

const parseTopicIds = (value: string | null) => (value ?? "")
  .split(",")
  .map(Number)
  .filter((id) => Number.isInteger(id) && id > 0);

function ListSkeleton() {
  return (
    <div aria-label="Đang tải danh sách nội dung" aria-busy="true" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="rounded-3xl border border-line bg-surface p-5">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="mt-5 h-7 w-4/5" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <Skeleton className="mt-7 h-11 w-full" />
        </div>
      ))}
    </div>
  );
}

export function PracticeContentList({ mode }: { mode: ListMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const page = parsePage(searchParams.get("page"));
  const selectedTopicIds = parseTopicIds(searchParams.get("topics"));
  const topicKey = selectedTopicIds.join(",");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [randomBusy, setRandomBusy] = useState(false);
  const [randomError, setRandomError] = useState<string | null>(null);
  const requestKey = `${mode}:${page}:${topicKey}:${reloadKey}`;
  const [requestState, setRequestState] = useState<{
    key: string;
    result: PaginatedResponse<PracticeContent> | null;
    error: string | null;
  }>({ key: "", result: null, error: null });
  const text = copy[mode];
  const currentState = requestState.key === requestKey ? requestState : null;
  const result = currentState?.result ?? null;
  const error = currentState?.error ?? null;

  useEffect(() => {
    practiceContentApi.listTopics().then((response) => setTopics(response.data)).catch(() => setTopics([]));
  }, []);

  useEffect(() => {
    let active = true;
    const requestTopicIds = parseTopicIds(topicKey);

    const request = mode === "available"
      ? practiceContentApi.listAvailable(page, 12, requestTopicIds)
      : practiceContentApi.listPersonal(page, 12, requestTopicIds);

    request
      .then((response) => {
        if (active) setRequestState({ key: requestKey, result: response, error: null });
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setRequestState({
          key: requestKey,
          result: null,
          error: requestError instanceof ApiError ? requestError.message : "Không thể tải nội dung luyện tập.",
        });
      });

    return () => {
      active = false;
    };
  }, [mode, page, requestKey, topicKey]);

  function toggleTopic(topicId: number) {
    const nextIds = selectedTopicIds.includes(topicId)
      ? selectedTopicIds.filter((id) => id !== topicId)
      : [...selectedTopicIds, topicId];
    const query = new URLSearchParams(searchParams.toString());
    query.set("page", "1");
    if (nextIds.length) query.set("topics", nextIds.join(","));
    else query.delete("topics");
    router.replace(`?${query.toString()}`);
  }

  function showAllTopics() {
    const query = new URLSearchParams(searchParams.toString());
    query.delete("topics");
    query.set("page", "1");
    router.replace(`?${query.toString()}`);
  }

  async function chooseRandom() {
    setRandomBusy(true);
    setRandomError(null);
    try {
      const response = await practiceContentApi.random(selectedTopicIds);
      router.push(`/luyen-tap/${response.data.id}`);
    } catch (requestError) {
      setRandomError(requestError instanceof ApiError && requestError.status === 404
        ? "Hiện chưa có nội dung khả dụng để chọn ngẫu nhiên."
        : requestError instanceof ApiError ? requestError.message : "Không thể chọn nội dung ngẫu nhiên.");
    } finally {
      setRandomBusy(false);
    }
  }

  return (
    <section>
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">{text.eyebrow}</p>
          <h1 className="mt-3 text-balance font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            {text.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink-secondary">{text.description}</p>
        </div>
        {mode === "personal" ? (
          <Link href="/noi-dung-cua-toi/moi" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-coral px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-coral-hover">
            <Plus className="size-4" aria-hidden="true" /> Tạo nội dung
          </Link>
        ) : (
          <Button
            variant="secondary"
            icon={<Dices className="size-4" />}
            loading={randomBusy}
            onClick={() => { void chooseRandom(); }}
          >
            Chọn ngẫu nhiên
          </Button>
        )}
      </div>

      {randomError && <div className="mt-5"><Banner tone="error">{randomError}</Banner></div>}

      {topics.length > 0 && (
        <div className="mt-7 rounded-2xl border border-line bg-surface p-4" aria-label="Lọc theo chủ đề">
          <div className="flex items-center gap-2 text-sm font-bold text-ink"><Tags className="size-4 text-brand" /> Chủ đề</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {topics.filter((topic) => topic.slug === "tong-hop").map((topic) => (
              <button key={topic.id} type="button" aria-pressed={selectedTopicIds.length === 0} onClick={showAllTopics} className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${selectedTopicIds.length === 0 ? "border-brand bg-brand text-white" : "border-line bg-canvas text-ink-secondary hover:border-brand-border hover:text-brand"}`}>
                {topic.name}
              </button>
            ))}
            {topics.filter((topic) => topic.slug !== "tong-hop").map((topic) => {
              const active = selectedTopicIds.includes(topic.id);
              return (
                <button key={topic.id} type="button" aria-pressed={active} onClick={() => toggleTopic(topic.id)} className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${active ? "border-brand bg-brand text-white" : "border-line bg-canvas text-ink-secondary hover:border-brand-border hover:text-brand"}`}>
                  {topic.name}
                </button>
              );
            })}
            {selectedTopicIds.length > 0 && <button type="button" onClick={showAllTopics} className="min-h-9 px-2 text-xs font-bold text-coral hover:underline">Xóa bộ lọc</button>}
          </div>
        </div>
      )}

      <div className="mt-8 flex items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Danh sách nội dung</h2>
          {result && <p className="mt-1 text-sm text-ink-muted">{result.meta.total} nội dung</p>}
        </div>
        <p className="hidden max-w-md text-right text-xs leading-5 text-ink-muted sm:block">
          Chọn chủ đề bạn muốn khám phá.
        </p>
      </div>

      <div className="mt-6" aria-live="polite">
        {!result && !error && <ListSkeleton />}

        {error && (
          <Banner
            tone="error"
            title="Không tải được nội dung"
            action={(
              <Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} onClick={() => setReloadKey((key) => key + 1)}>
                Thử lại
              </Button>
            )}
          >
            {error}
          </Banner>
        )}

        {result?.data.length === 0 && (
          <EmptyState
            title={text.emptyTitle}
            description={text.emptyDescription}
            icon={mode === "available" ? <BookOpenText className="size-5" /> : <FolderHeart className="size-5" />}
            action={mode === "personal" ? (
              <Link href="/noi-dung-cua-toi/moi" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-coral px-4 text-sm font-bold text-white hover:bg-coral-hover">
                <Plus className="size-4" aria-hidden="true" /> Tạo nội dung
              </Link>
            ) : undefined}
          />
        )}

        {result && result.data.length > 0 && (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {result.data.map((content) => (
                <PracticeContentCard
                  key={content.id}
                  content={content}
                  detailBasePath={text.detailBasePath}
                  showStatus={mode === "personal"}
                  actionLabel={mode === "available" ? "Chọn nội dung" : undefined}
                />
              ))}
            </div>
            <div className="mt-8">
              <Pagination
                page={result.meta.current_page}
                lastPage={result.meta.last_page}
                makeHref={(nextPage) => `${text.detailBasePath}?page=${nextPage}`}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
