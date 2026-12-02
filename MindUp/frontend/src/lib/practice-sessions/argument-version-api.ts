import { apiRequest } from "@/lib/api/client";
import type { DataResponse, PaginatedResponse } from "@/lib/practice-contents/types";
import type { ArgumentVersion } from "./types";

export const argumentVersionApi = {
  list: (sessionId: number, page = 1) =>
    apiRequest<PaginatedResponse<ArgumentVersion>>(`/api/v1/practice-sessions/${sessionId}/versions?page=${page}&per_page=12`),
  get: (sessionId: number, versionId: number) =>
    apiRequest<DataResponse<ArgumentVersion>>(`/api/v1/practice-sessions/${sessionId}/versions/${versionId}`),
};
