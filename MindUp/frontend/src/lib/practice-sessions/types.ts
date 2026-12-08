export type PracticeSessionStatus = "in_progress" | "completed";

export type PracticeSessionSummary = {
  id: number;
  practice_content_id: number;
  content_title_snapshot: string;
  status: PracticeSessionStatus;
  revision: number;
  target_duration_seconds: number | null;
  started_at: string;
  last_saved_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PracticeSession = PracticeSessionSummary & {
  content_description_snapshot: string;
  content_guidance_snapshot: string | null;
  argument_structure_snapshot?: {
    name: string;
    description: string | null;
    steps: Array<{ position: number; title: string; prompt: string }>;
  } | null;
  argument?: {
    id: number;
    body: string | null;
    current_recording_id: number | null;
    creator: { id: number; full_name: string };
  };
  notes?: SessionNote[];
  reference_sources?: ReferenceSource[];
};

export type StartPracticeSessionInput = {
  practice_content_id: number;
  target_duration_seconds: 300 | 600 | 900 | null;
};

export type SavePracticeSessionInput = {
  revision: number;
  body?: string | null;
  current_recording_id?: number | null;
};

export type AudioRecording = {
  id: number;
  argument_id: number;
  mime_type: string;
  size_bytes: number;
  duration_seconds: number | string | null;
  transcription_status: "pending" | "processing" | "completed" | "failed";
  transcript: string | null;
  transcription_error: { code: string; message: string; retryable: boolean } | null;
  requested_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  referenced_by_versions?: Array<{ id: number; version_number: number }>;
  created_at: string;
  updated_at: string;
};

export type ArgumentVersion = {
  id: number;
  version_number: number;
  body_snapshot: string | null;
  audio_recording_id: number | null;
  creator: { id: number; full_name: string };
  created_at: string;
};

export type SessionNote = {
  id: number;
  body: string;
  created_at: string;
  updated_at: string;
};

export type ReferenceSource = {
  id: number;
  source_name: string;
  url: string | null;
  citation: string | null;
  created_at: string;
  updated_at: string;
};

export type AiFeedback = {
  id: number;
  argument_version_id: number;
  status: "pending" | "processing" | "completed" | "failed";
  input_source: "body_snapshot" | "audio_transcript";
  input_text: string;
  questions: string[] | null;
  error: { code: string; message: string; retryable: boolean } | null;
  requested_at: string | null;
  started_at: string | null;
  finished_at: string | null;
};
