import { apiRequest } from "@/lib/api/client";
import type { DataResponse } from "@/lib/practice-contents/types";
import type { AudioRecording } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export const audioRecordingApi = {
  list: (sessionId: number) =>
    apiRequest<DataResponse<AudioRecording[]>>(`/api/v1/practice-sessions/${sessionId}/audio-recordings`),
  upload: (sessionId: number, file: File) => {
    const body = new FormData();
    body.append("audio", file);
    return apiRequest<DataResponse<AudioRecording>>(`/api/v1/practice-sessions/${sessionId}/audio-recordings`, {
      method: "POST",
      body,
    });
  },
  requestTranscription: (sessionId: number, recordingId: number) =>
    apiRequest<DataResponse<AudioRecording>>(`/api/v1/practice-sessions/${sessionId}/audio-recordings/${recordingId}/transcription`, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  getTranscription: (sessionId: number, recordingId: number) =>
    apiRequest<DataResponse<AudioRecording>>(`/api/v1/practice-sessions/${sessionId}/audio-recordings/${recordingId}/transcription`),
  fileUrl: (sessionId: number, recordingId: number) =>
    `${API_URL}/api/v1/practice-sessions/${sessionId}/audio-recordings/${recordingId}/file`,
};
