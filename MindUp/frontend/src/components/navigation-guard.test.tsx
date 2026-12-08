import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NavigationGuardProvider, useNavigationGuard } from "./navigation-guard";

const mocks = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

function ActiveGuard({ unsaved = false }: { unsaved?: boolean }) {
  const { requestNavigation, setGuard } = useNavigationGuard();
  useEffect(() => {
    setGuard({ active: true, hasUnsavedChanges: unsaved });
    return () => setGuard({ active: false, hasUnsavedChanges: false });
  }, [setGuard, unsaved]);
  return <button type="button" onClick={() => requestNavigation("/lich-su", () => undefined)}>Lịch sử luyện tập</button>;
}

describe("NavigationGuardProvider", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("asks for confirmation before navigating away from an active session", async () => {
    render(<NavigationGuardProvider><ActiveGuard /></NavigationGuardProvider>);

    fireEvent.click(screen.getByRole("button", { name: "Lịch sử luyện tập" }));
    const dialog = await screen.findByRole("dialog", { name: "Rời phiên luyện tập?" });
    expect(dialog).toHaveTextContent("Phiên vẫn được giữ để bạn quay lại sau.");
    expect(mocks.push).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Tiếp tục luyện tập" }));
    expect(screen.queryByRole("dialog", { name: "Rời phiên luyện tập?" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Lịch sử luyện tập" }));
    fireEvent.click(await screen.findByRole("button", { name: "Rời phiên" }));
    expect(mocks.push).toHaveBeenCalledWith("/lich-su");
  });

  it("warns about unsaved work and blocks a browser unload", async () => {
    render(<NavigationGuardProvider><ActiveGuard unsaved /></NavigationGuardProvider>);
    await waitFor(() => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });

    fireEvent.click(screen.getByRole("button", { name: "Lịch sử luyện tập" }));
    const dialog = await screen.findByRole("dialog", { name: "Rời phiên khi chưa lưu?" });
    expect(dialog).toHaveTextContent("phần đang soạn có thể bị mất");
  });
});
