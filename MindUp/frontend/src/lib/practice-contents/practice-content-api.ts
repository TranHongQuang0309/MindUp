import { apiRequest } from "@/lib/api/client";
import type { DataResponse, PaginatedResponse, PersonalPracticeContentInput, PracticeContent, PracticeContentStatus } from "./types";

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
  random: () =>
    apiRequest<DataResponse<PracticeContent>>("/api/v1/practice-contents/random"),
  listPersonal: (page = 1, perPage = 12) =>
    apiRequest<PaginatedResponse<PracticeContent>>(
      `/api/v1/my/practice-contents?${paginationQuery(page, perPage)}`,
    ),
  getPersonal: (id: number) =>
    apiRequest<DataResponse<PracticeContent>>(`/api/v1/my/practice-contents/${id}`),
  createPersonal: (input: PersonalPracticeContentInput) =>
    apiRequest<DataResponse<PracticeContent>>("/api/v1/my/practice-contents", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updatePersonal: (id: number, input: PersonalPracticeContentInput) =>
    apiRequest<DataResponse<PracticeContent>>(`/api/v1/my/practice-contents/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  updatePersonalStatus: (id: number, status: PracticeContentStatus) =>
    apiRequest<DataResponse<PracticeContent>>(`/api/v1/my/practice-contents/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
