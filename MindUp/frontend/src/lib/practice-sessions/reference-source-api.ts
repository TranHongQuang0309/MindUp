import { apiRequest } from "@/lib/api/client";
import type { DataResponse } from "@/lib/practice-contents/types";
import type { ReferenceSource } from "./types";

export type ReferenceSourceInput = { source_name: string; url: string | null; citation: string | null };
type MutationResponse = DataResponse<ReferenceSource> & { meta: { session_revision: number } };

export const referenceSourceApi = {
  list: (sessionId: number) => apiRequest<{ data: ReferenceSource[] }>(`/api/v1/practice-sessions/${sessionId}/reference-sources`),
  create: (sessionId: number, revision: number, input: ReferenceSourceInput) =>
    apiRequest<MutationResponse>(`/api/v1/practice-sessions/${sessionId}/reference-sources`, {
      method: "POST",
      body: JSON.stringify({ revision, ...input }),
    }),
  update: (sessionId: number, sourceId: number, revision: number, input: ReferenceSourceInput) =>
    apiRequest<MutationResponse>(`/api/v1/practice-sessions/${sessionId}/reference-sources/${sourceId}`, {
      method: "PATCH",
      body: JSON.stringify({ revision, ...input }),
    }),
  remove: (sessionId: number, sourceId: number, revision: number) =>
    apiRequest<{ data: { session_revision: number }; message: string }>(`/api/v1/practice-sessions/${sessionId}/reference-sources/${sourceId}`, {
      method: "DELETE",
      body: JSON.stringify({ revision }),
    }),
};
