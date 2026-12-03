import { apiRequest } from "@/lib/api/client";
import type { ArgumentStructure, DataResponse, PaginatedResponse, PersonalPracticeContentInput, PracticeContent, PracticeContentStatus, Topic } from "./types";

const paginationQuery = (page: number, perPage: number, topicIds: number[] = []) => {
  const query = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });
  topicIds.forEach((id) => query.append("topic_ids[]", String(id)));

  return query.toString();
};

export const practiceContentApi = {
  listTopics: () => apiRequest<{ data: Topic[] }>("/api/v1/topics"),
  listArgumentStructures: () => apiRequest<{ data: ArgumentStructure[] }>("/api/v1/argument-structures"),
  listAvailable: (page = 1, perPage = 12, topicIds: number[] = []) =>
    apiRequest<PaginatedResponse<PracticeContent>>(
      `/api/v1/practice-contents?${paginationQuery(page, perPage, topicIds)}`,
    ),
  getAvailable: (id: number) =>
    apiRequest<DataResponse<PracticeContent>>(`/api/v1/practice-contents/${id}`),
  random: (topicIds: number[] = []) => {
    const query = new URLSearchParams();
    topicIds.forEach((id) => query.append("topic_ids[]", String(id)));
    return apiRequest<DataResponse<PracticeContent>>(`/api/v1/practice-contents/random${query.size ? `?${query}` : ""}`);
  },
  listPersonal: (page = 1, perPage = 12, topicIds: number[] = []) =>
    apiRequest<PaginatedResponse<PracticeContent>>(
      `/api/v1/my/practice-contents?${paginationQuery(page, perPage, topicIds)}`,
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
