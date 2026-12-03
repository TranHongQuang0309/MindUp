export type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "locked";
  email_verified_at: string | null;
};

export type LoginInput = { email: string; password: string };
export type RegisterInput = { full_name: string; email: string; password: string; password_confirmation: string };
export type ResetPasswordInput = { email: string; token: string; password: string; password_confirmation: string };
export type UpdateProfileInput = { full_name: string; email: string; current_password?: string };
export type ChangePasswordInput = { current_password: string; password: string; password_confirmation: string };
export type DataResponse<T> = { data: T; message?: string };
export type MessageResponse = { message: string };
