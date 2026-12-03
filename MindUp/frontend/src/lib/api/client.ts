export type ValidationErrors = Record<string, string[]>;

export class ApiError extends Error {
  constructor(public status: number, message: string, public errors: ValidationErrors = {}) {
    super(message);
    this.name = "ApiError";
  }
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

function xsrfToken(): string | null {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie.split("; ").find((item) => item.startsWith("XSRF-TOKEN="));
  if (!cookie) return null;
  try { return decodeURIComponent(cookie.slice("XSRF-TOKEN=".length)); } catch { return null; }
}

async function responseError(response: Response): Promise<ApiError> {
  let payload: { message?: string; errors?: ValidationErrors } = {};
  try { payload = await response.json(); } catch { /* Response không có JSON hợp lệ. */ }
  const defaults: Record<number, string> = {
    401: "Phiên đăng nhập không còn hiệu lực. Vui lòng đăng nhập lại.",
    403: "Bạn không có quyền thực hiện thao tác này.",
    419: "Phiên bảo mật đã hết hạn. Vui lòng tải lại trang rồi thử lại.",
    422: "Vui lòng kiểm tra lại thông tin đã nhập.",
    429: "Bạn đã gửi quá nhiều yêu cầu. Vui lòng chờ rồi thử lại.",
  };
  return new ApiError(response.status, payload.message || defaults[response.status] || "Không thể hoàn tất yêu cầu.", payload.errors || {});
}

export async function initializeCsrf(): Promise<void> {
  let response: Response;
  try { response = await fetch(`${API_URL}/sanctum/csrf-cookie`, { method: "GET", credentials: "include", headers: { Accept: "application/json" } }); }
  catch { throw new ApiError(0, "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại."); }
  if (!response.ok) throw await responseError(response);
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const unsafe = !["GET", "HEAD", "OPTIONS"].includes(method);
  if (unsafe) await initializeCsrf();
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const token = unsafe ? xsrfToken() : null;
  if (unsafe && !token) {
    throw new ApiError(419, "Không thể khởi tạo phiên bảo mật. Hãy bảo đảm frontend và API dùng cùng hostname rồi tải lại trang.");
  }
  if (token) headers.set("X-XSRF-TOKEN", token);

  let response: Response;
  try { response = await fetch(`${API_URL}${path}`, { ...options, method, headers, credentials: "include" }); }
  catch { throw new ApiError(0, "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại."); }
  if (!response.ok) throw await responseError(response);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
