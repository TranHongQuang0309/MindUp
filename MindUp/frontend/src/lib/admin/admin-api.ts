import { apiRequest } from "@/lib/api/client";
import type { DataResponse, PaginatedResponse, PracticeContentStatus } from "@/lib/practice-contents/types";
import type { AdminContentInput, AdminPracticeContent, AdminUser } from "./types";

type ListOptions<TStatus extends string> = {
  page?: number;
  search?: string;
  status?: TStatus;
};

function queryString<TStatus extends string>({ page = 1, search, status }: ListOptions<TStatus>) {
  const query = new URLSearchParams({ page: String(page) });
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  return query.toString();
}

export const adminApi = {
  listUsers: (options: ListOptions<AdminUser["status"]>) =>
    apiRequest<PaginatedResponse<AdminUser>>(`/api/v1/admin/users?${queryString(options)}`),
  updateUserStatus: (id: number, status: AdminUser["status"]) =>
    apiRequest<DataResponse<AdminUser>>(`/api/v1/admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  listContents: (options: ListOptions<PracticeContentStatus>) =>
    apiRequest<PaginatedResponse<AdminPracticeContent>>(`/api/v1/admin/practice-contents?${queryString(options)}`),
  createContent: (input: AdminContentInput) =>
    apiRequest<DataResponse<AdminPracticeContent>>("/api/v1/admin/practice-contents", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateContent: (id: number, input: AdminContentInput) =>
    apiRequest<DataResponse<AdminPracticeContent>>(`/api/v1/admin/practice-contents/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  updateContentStatus: (id: number, status: PracticeContentStatus) =>
    apiRequest<DataResponse<AdminPracticeContent>>(`/api/v1/admin/practice-contents/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
