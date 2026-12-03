import { apiRequest } from "@/lib/api/client";
import type { DataResponse } from "@/lib/practice-contents/types";
import type { SessionNote } from "./types";

type MutationResponse = DataResponse<SessionNote> & { meta: { session_revision: number } };

export const sessionNoteApi = {
  list: (sessionId: number) => apiRequest<{ data: SessionNote[] }>(`/api/v1/practice-sessions/${sessionId}/notes`),
  create: (sessionId: number, revision: number, body: string) =>
    apiRequest<MutationResponse>(`/api/v1/practice-sessions/${sessionId}/notes`, {
      method: "POST",
      body: JSON.stringify({ revision, body }),
    }),
  update: (sessionId: number, noteId: number, revision: number, body: string) =>
    apiRequest<MutationResponse>(`/api/v1/practice-sessions/${sessionId}/notes/${noteId}`, {
      method: "PATCH",
      body: JSON.stringify({ revision, body }),
    }),
  remove: (sessionId: number, noteId: number, revision: number) =>
    apiRequest<{ data: { session_revision: number }; message: string }>(`/api/v1/practice-sessions/${sessionId}/notes/${noteId}`, {
      method: "DELETE",
      body: JSON.stringify({ revision }),
    }),
};
