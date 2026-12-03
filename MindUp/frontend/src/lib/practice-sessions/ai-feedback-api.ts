import { apiRequest } from "@/lib/api/client";
import type { DataResponse } from "@/lib/practice-contents/types";
import type { AiFeedback } from "./types";

export const aiFeedbackApi = {
  get: (sessionId: number, versionId: number) =>
    apiRequest<DataResponse<AiFeedback>>(`/api/v1/practice-sessions/${sessionId}/versions/${versionId}/ai-feedback`),
  request: (sessionId: number, versionId: number) =>
    apiRequest<DataResponse<AiFeedback>>(`/api/v1/practice-sessions/${sessionId}/versions/${versionId}/ai-feedback`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
};
