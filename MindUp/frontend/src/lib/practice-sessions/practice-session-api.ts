import { apiRequest } from "@/lib/api/client";
import type { DataResponse } from "@/lib/practice-contents/types";
import type { PracticeSession, StartPracticeSessionInput } from "./types";

export const practiceSessionApi = {
  start: (input: StartPracticeSessionInput) =>
    apiRequest<DataResponse<PracticeSession>>("/api/v1/practice-sessions", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  get: (id: number) =>
    apiRequest<DataResponse<PracticeSession>>(`/api/v1/practice-sessions/${id}`),
};
