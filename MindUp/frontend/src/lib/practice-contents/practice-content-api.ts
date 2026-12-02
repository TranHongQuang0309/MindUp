import { apiRequest } from "@/lib/api/client";
import type { DataResponse, PaginatedResponse, PracticeContent } from "./types";

const paginationQuery = (page: number, perPage: number) => {
  const query = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });

  return query.toString();
};

export const practiceContentApi = {
  listAvailable: (page = 1, perPage = 12) =>
    apiRequest<PaginatedResponse<PracticeContent>>(
      `/api/v1/practice-contents?${paginationQuery(page, perPage)}`,
    ),
  getAvailable: (id: number) =>
    apiRequest<DataResponse<PracticeContent>>(`/api/v1/practice-contents/${id}`),
  listPersonal: (page = 1, perPage = 12) =>
    apiRequest<PaginatedResponse<PracticeContent>>(
      `/api/v1/my/practice-contents?${paginationQuery(page, perPage)}`,
    ),
  getPersonal: (id: number) =>
    apiRequest<DataResponse<PracticeContent>>(`/api/v1/my/practice-contents/${id}`),
};
