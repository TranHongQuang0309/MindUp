import { apiRequest } from "@/lib/api/client";
import type { DataResponse } from "@/lib/practice-contents/types";
import type { PracticeSession, SavePracticeSessionInput, StartPracticeSessionInput } from "./types";

export const practiceSessionApi = {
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
};
