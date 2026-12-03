import { beforeEach, describe, expect, it, vi } from "vitest";
import { practiceContentApi } from "./practice-content-api";

const paginatedResponse = {
  data: [],
  links: { first: "", last: "", prev: null, next: null },
  meta: { current_page: 1, from: null, last_page: 1, per_page: 12, to: null, total: 0 },
};

describe("practice content API", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads available content with server-side pagination and session credentials", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(paginatedResponse), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }));
    vi.stubGlobal("fetch", fetchMock);

    await practiceContentApi.listAvailable(3, 12);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain("/api/v1/practice-contents?page=3&per_page=12");
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: "GET", credentials: "include" });
  });

  it("uses the ownership-scoped endpoint for personal content", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(paginatedResponse), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: {} }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }));
    vi.stubGlobal("fetch", fetchMock);

    await practiceContentApi.listPersonal(2, 6);
    await practiceContentApi.getPersonal(19);

    expect(fetchMock.mock.calls[0][0]).toContain("/api/v1/my/practice-contents?page=2&per_page=6");
    expect(fetchMock.mock.calls[1][0]).toContain("/api/v1/my/practice-contents/19");
  });

  it("sends only editable fields and changes status through the dedicated endpoint", async () => {
    document.cookie = "XSRF-TOKEN=test-token; path=/";
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: { id: 8 } }), { status: 201, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: { id: 8, status: "unavailable" } }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    await practiceContentApi.createPersonal({ title: "Chủ đề", description: "Mô tả", guidance: null });
    await practiceContentApi.updatePersonalStatus(8, "unavailable");

    expect(JSON.parse(fetchMock.mock.calls[1][1].body as string)).toEqual({
      title: "Chủ đề",
      description: "Mô tả",
      guidance: null,
    });
    expect(fetchMock.mock.calls[3][0]).toContain("/api/v1/my/practice-contents/8/status");
    expect(JSON.parse(fetchMock.mock.calls[3][1].body as string)).toEqual({ status: "unavailable" });
  });
});
