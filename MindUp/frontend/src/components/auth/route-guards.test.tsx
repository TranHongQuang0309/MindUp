import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireAdmin } from "./route-guards";

const mocks = vi.hoisted(() => ({ replace: vi.fn(), pathname: "/quan-tri/chu-de", auth: { status: "unauthenticated", user: null } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: mocks.replace }), usePathname: () => mocks.pathname }));
vi.mock("./auth-provider", () => ({ useAuth: () => mocks.auth }));

describe("RequireAdmin", () => {
  beforeEach(() => { mocks.replace.mockReset(); mocks.pathname = "/quan-tri/chu-de"; });
  it("preserves the requested admin path when redirecting to login", async () => {
    render(<RequireAdmin><div>Quản trị</div></RequireAdmin>);
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith("/dang-nhap?next=%2Fquan-tri%2Fchu-de"));
  });
});
