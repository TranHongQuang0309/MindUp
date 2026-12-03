import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LandingAccountActions } from "./landing-account-actions";

const auth = vi.hoisted(() => ({ status: "unauthenticated", user: null as null | { full_name: string; email_verified_at: string | null } }));
vi.mock("@/components/auth/auth-provider", () => ({ useAuth: () => auth }));

describe("LandingAccountActions", () => {
  afterEach(() => { cleanup(); auth.status = "unauthenticated"; auth.user = null; });

  it("links a signed-in user back to the practice workspace", () => {
    auth.status = "authenticated";
    auth.user = { full_name: "Quang", email_verified_at: "2026-12-01T00:00:00Z" };
    render(<LandingAccountActions variant="header" />);

    expect(screen.getByRole("link", { name: "Vào không gian luyện tập" })).toHaveAttribute("href", "/tong-quan");
    expect(screen.queryByRole("link", { name: "Đăng nhập" })).not.toBeInTheDocument();
  });

  it("keeps login and registration actions for visitors", () => {
    render(<LandingAccountActions variant="header" />);
    expect(screen.getByRole("link", { name: "Đăng nhập" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Đăng ký" })).toBeInTheDocument();
  });
});
