export type PracticeContentScope = "shared" | "private";
export type PracticeContentStatus = "available" | "unavailable";

export type PracticeContent = {
  id: number;
  title: string;
  description: string;
  guidance: string | null;
  scope: PracticeContentScope;
  status: PracticeContentStatus;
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
