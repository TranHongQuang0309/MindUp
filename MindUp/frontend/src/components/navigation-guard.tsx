"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Dialog } from "@/components/ui/dialog";

type GuardState = {
  active: boolean;
  hasUnsavedChanges: boolean;
};

type NavigationGuardContextValue = {
  guard: GuardState;
  setGuard: (guard: GuardState) => void;
  requestNavigation: (href: string, preventNavigation: () => void) => void;
  requestAction: (action: () => void | Promise<void>) => void;
};

const inactiveGuard: GuardState = { active: false, hasUnsavedChanges: false };

const NavigationGuardContext = createContext<NavigationGuardContextValue>({
  guard: inactiveGuard,
  setGuard: () => undefined,
  requestNavigation: () => undefined,
  requestAction: (action) => { void action(); },
});

export function NavigationGuardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [guard, setGuard] = useState<GuardState>(inactiveGuard);
  const [pendingAction, setPendingAction] = useState<(() => void | Promise<void>) | null>(null);

  useEffect(() => {
    if (!guard.active) return;
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [guard.active]);

  const requestAction = useCallback((action: () => void | Promise<void>) => {
    if (!guard.active) {
      void action();
      return;
    }
    setPendingAction(() => action);
  }, [guard.active]);

  const requestNavigation = useCallback((href: string, preventNavigation: () => void) => {
    if (!guard.active) return;
    preventNavigation();
    setPendingAction(() => () => router.push(href));
  }, [guard.active, router]);

  const contextValue = useMemo(
    () => ({ guard, setGuard, requestNavigation, requestAction }),
    [guard, requestAction, requestNavigation],
  );
  const closeDialog = () => setPendingAction(null);
  const confirmLeave = () => {
    const action = pendingAction;
    setPendingAction(null);
    if (action) void action();
  };

  return (
    <NavigationGuardContext.Provider value={contextValue}>
      {children}
      <Dialog
        open={pendingAction !== null}
        title={guard.hasUnsavedChanges ? "Rời phiên khi chưa lưu?" : "Rời phiên luyện tập?"}
        description={guard.hasUnsavedChanges
          ? "Bạn còn thay đổi chưa lưu. Nếu rời đi, phần đang soạn có thể bị mất."
          : "Phiên vẫn được giữ để bạn quay lại sau. Bạn có chắc muốn rời không?"}
        confirmLabel="Rời phiên"
        cancelLabel="Tiếp tục luyện tập"
        destructive={guard.hasUnsavedChanges}
        onConfirm={confirmLeave}
        onClose={closeDialog}
      />
    </NavigationGuardContext.Provider>
  );
}

export function useNavigationGuard() {
  return useContext(NavigationGuardContext);
}

type NavigationGuardLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function NavigationGuardLink({ href, onNavigate, ...props }: NavigationGuardLinkProps) {
  const pathname = usePathname();
  const { requestNavigation } = useNavigationGuard();
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        onNavigate?.(event);
        if (pathname !== href) requestNavigation(href, () => event.preventDefault());
      }}
      {...props}
    />
  );
}
