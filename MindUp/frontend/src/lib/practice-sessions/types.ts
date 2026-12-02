export type PracticeSessionStatus = "in_progress" | "completed";

export type PracticeSession = {
  id: number;
  practice_content_id: number;
  content_title_snapshot: string;
  content_description_snapshot: string;
  content_guidance_snapshot: string | null;
  status: PracticeSessionStatus;
  revision: number;
  target_duration_seconds: number | null;
  started_at: string;
  last_saved_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  argument?: {
    id: number;
    body: string | null;
    current_recording_id: number | null;
    creator: { id: number; full_name: string };
  };
};

export type StartPracticeSessionInput = {
  practice_content_id: number;
  target_duration_seconds: 300 | 600 | 900 | null;
};

export type SavePracticeSessionInput = {
  revision: number;
  body: string | null;
};
