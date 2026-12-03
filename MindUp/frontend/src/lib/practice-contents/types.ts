export type PracticeContentScope = "shared" | "private";
export type PracticeContentStatus = "available" | "unavailable";

export type Topic = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
};

export type ArgumentStructureStep = { id: number; position: number; title: string; prompt: string };
export type ArgumentStructure = {
  id: number;
  name: string;
  description: string | null;
  status: "active" | "inactive";
  steps: ArgumentStructureStep[];
  created_at: string;
  updated_at: string;
};

export type PracticeContent = {
  id: number;
  title: string;
  description: string;
  guidance: string | null;
  scope: PracticeContentScope;
  status: PracticeContentStatus;
  topics?: Topic[];
  argument_structure?: ArgumentStructure | null;
  creator: {
    id: number;
    full_name: string;
  };
  created_at: string;
  updated_at: string;
};

export type PersonalPracticeContentInput = {
  title: string;
  description: string;
  guidance: string | null;
  topic_ids?: number[];
  argument_structure_id?: number | null;
};

export type PaginationMeta = {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta: PaginationMeta;
};

export type DataResponse<T> = { data: T; message?: string };
