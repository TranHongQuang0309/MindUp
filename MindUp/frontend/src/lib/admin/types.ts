import type { PracticeContentStatus } from "@/lib/practice-contents/types";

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
  created_at: string;
  updated_at: string;
};

export type AdminContentInput = {
  title: string;
  description: string;
  guidance: string | null;
};
