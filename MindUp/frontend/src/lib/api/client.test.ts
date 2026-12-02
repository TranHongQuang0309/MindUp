import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./client";

describe("Sanctum API client", () => {
  beforeEach(() => {
    document.cookie = "XSRF-TOKEN=; Max-Age=0; path=/";
    vi.unstubAllGlobals();
  });

  it("initializes CSRF and sends decoded token with credentials for mutations", async () => {
    document.cookie = "XSRF-TOKEN=token%3Dencoded; path=/";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: { id: 1 } }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/api/v1/auth/login", { method: "POST", body: JSON.stringify({ email: "user@example.test", password: "secret" }) });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toContain("/sanctum/csrf-cookie");
    const request = fetchMock.mock.calls[1][1] as RequestInit;
    expect(request.credentials).toBe("include");
    expect(new Headers(request.headers).get("X-XSRF-TOKEN")).toBe("token=encoded");
    expect(new Headers(request.headers).has("Cookie")).toBe(false);
    expect(new Headers(request.headers).has("Origin")).toBe(false);
  });

  it("does not initialize CSRF for safe requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { id: 1 } }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    await apiRequest("/api/v1/auth/me");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "GET", credentials: "include" });
  });

  it("keeps validation errors and never retries a 419 mutation", async () => {
    document.cookie = "XSRF-TOKEN=valid-token; path=/";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "CSRF token mismatch.", errors: { email: ["Email không hợp lệ."] } }), { status: 419, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    const promise = apiRequest("/api/v1/auth/login", { method: "POST", body: "{}" });
    await expect(promise).rejects.toMatchObject({ status: 419, message: "CSRF token mismatch.", errors: { email: ["Email không hợp lệ."] } });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("stops safely when the CSRF cookie cannot be read", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(apiRequest("/api/v1/auth/login", { method: "POST", body: "{}" })).rejects.toMatchObject({ status: 419 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns a safe network error without exposing request data", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("socket secret details")));
    await expect(apiRequest("/api/v1/auth/me")).rejects.toMatchObject({ status: 0, message: "Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại." });
  });
});
