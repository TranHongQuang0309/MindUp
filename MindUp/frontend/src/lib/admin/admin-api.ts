import { apiRequest } from "@/lib/api/client";
import type { DataResponse, PaginatedResponse, PracticeContentStatus } from "@/lib/practice-contents/types";
import type { ContentQualityChecklist } from "@/components/admin/content-quality-checklist";
import type { AdminArgumentStructure, AdminArgumentStructureInput, AdminContentInput, AdminPracticeContent, AdminTopic, AdminTopicInput, AdminUser } from "./types";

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
  updateContentStatus: (id: number, status: PracticeContentStatus, qualityChecklist?: ContentQualityChecklist) =>
    apiRequest<DataResponse<AdminPracticeContent>>(`/api/v1/admin/practice-contents/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, ...(qualityChecklist ? { quality_checklist: qualityChecklist } : {}) }),
    }),
  listTopics: (options: ListOptions<AdminTopic["status"]>) =>
    apiRequest<PaginatedResponse<AdminTopic>>(`/api/v1/admin/topics?${queryString(options)}`),
  createTopic: (input: AdminTopicInput) =>
    apiRequest<DataResponse<AdminTopic>>("/api/v1/admin/topics", { method: "POST", body: JSON.stringify(input) }),
  updateTopic: (id: number, input: AdminTopicInput) =>
    apiRequest<DataResponse<AdminTopic>>(`/api/v1/admin/topics/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  updateTopicStatus: (id: number, status: AdminTopic["status"]) =>
    apiRequest<DataResponse<AdminTopic>>(`/api/v1/admin/topics/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  listArgumentStructures: (options: ListOptions<AdminArgumentStructure["status"]>) =>
    apiRequest<PaginatedResponse<AdminArgumentStructure>>(`/api/v1/admin/argument-structures?${queryString(options)}`),
  createArgumentStructure: (input: AdminArgumentStructureInput) =>
    apiRequest<DataResponse<AdminArgumentStructure>>("/api/v1/admin/argument-structures", { method: "POST", body: JSON.stringify(input) }),
  updateArgumentStructure: (id: number, input: AdminArgumentStructureInput) =>
    apiRequest<DataResponse<AdminArgumentStructure>>(`/api/v1/admin/argument-structures/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  updateArgumentStructureStatus: (id: number, status: AdminArgumentStructure["status"]) =>
    apiRequest<DataResponse<AdminArgumentStructure>>(`/api/v1/admin/argument-structures/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
