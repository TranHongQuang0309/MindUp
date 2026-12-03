import { apiRequest } from "@/lib/api/client";
import type { DataResponse, PaginatedResponse } from "@/lib/practice-contents/types";
import type {
  PracticeSession,
  PracticeSessionStatus,
  PracticeSessionSummary,
  SavePracticeSessionInput,
  StartPracticeSessionInput,
} from "./types";

export const practiceSessionApi = {
  list: (page = 1, status?: PracticeSessionStatus, perPage?: number) => {
    const query = new URLSearchParams({ page: String(page) });
    if (status) query.set("status", status);
    if (perPage) query.set("per_page", String(perPage));
    return apiRequest<PaginatedResponse<PracticeSessionSummary>>(`/api/v1/practice-sessions?${query.toString()}`);
  },
  start: (input: StartPracticeSessionInput) =>
    apiRequest<DataResponse<PracticeSession>>("/api/v1/practice-sessions", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  get: (id: number) =>
    apiRequest<DataResponse<PracticeSession>>(`/api/v1/practice-sessions/${id}`),
  save: (id: number, input: SavePracticeSessionInput) =>
    apiRequest<DataResponse<PracticeSession>>(`/api/v1/practice-sessions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  complete: (id: number, revision: number) =>
    apiRequest<DataResponse<PracticeSession>>(`/api/v1/practice-sessions/${id}/complete`, {
      method: "POST",
      body: JSON.stringify({ revision }),
    }),
  remove: (id: number, revision: number) =>
    apiRequest<void>(`/api/v1/practice-sessions/${id}`, {
      method: "DELETE",
      body: JSON.stringify({ revision }),
    }),
};
