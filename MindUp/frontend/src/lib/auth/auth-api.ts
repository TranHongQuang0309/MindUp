import { apiRequest } from "@/lib/api/client";
import type { AuthUser, DataResponse, LoginInput, MessageResponse, RegisterInput, ResetPasswordInput } from "./types";

const json = (value: unknown) => JSON.stringify(value);

export const authApi = {
  me: () => apiRequest<DataResponse<AuthUser>>("/api/v1/auth/me"),
  login: (input: LoginInput) => apiRequest<DataResponse<AuthUser>>("/api/v1/auth/login", { method: "POST", body: json(input) }),
  register: (input: RegisterInput) => apiRequest<DataResponse<AuthUser>>("/api/v1/auth/register", { method: "POST", body: json(input) }),
  logout: () => apiRequest<void>("/api/v1/auth/logout", { method: "POST" }),
  resendVerification: () => apiRequest<MessageResponse>("/api/v1/auth/email/verification-notification", { method: "POST" }),
  forgotPassword: (email: string) => apiRequest<MessageResponse>("/api/v1/auth/forgot-password", { method: "POST", body: json({ email }) }),
  resetPassword: (input: ResetPasswordInput) => apiRequest<MessageResponse>("/api/v1/auth/reset-password", { method: "POST", body: json(input) }),
};
