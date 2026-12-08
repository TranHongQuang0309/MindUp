import type { ArgumentStructure, ArgumentStructureStep, PracticeContentStatus, Topic } from "@/lib/practice-contents/types";
import type { ContentQualityChecklist } from "@/components/admin/content-quality-checklist";

export type AdminUser = {
  id: number;
  full_name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "locked";
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminPracticeContent = {
  id: number;
  created_by: number;
  creator: { id: number; full_name: string };
  title: string;
  description: string;
  guidance: string | null;
  scope: "shared";
  status: PracticeContentStatus;
  topics: Topic[];
  argument_structure: ArgumentStructure | null;
  created_at: string;
  updated_at: string;
};

export type AdminContentInput = {
  title: string;
  description: string;
  guidance: string;
  topic_ids: number[];
  argument_structure_id: number;
  quality_checklist: ContentQualityChecklist;
};

export type AdminTopic = Topic & {
  created_by: number;
  creator: { id: number; full_name: string };
};

export type AdminTopicInput = {
  name: string;
  description: string | null;
};

export type AdminArgumentStructure = Omit<ArgumentStructure, "steps"> & {
  steps: ArgumentStructureStep[];
  created_by: number;
  creator: { id: number; full_name: string };
};

export type AdminArgumentStructureInput = {
  name: string;
  description: string | null;
  steps: Array<{ title: string; prompt: string }>;
};
