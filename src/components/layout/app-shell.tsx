"use client";

import { Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { SectionTabs } from "./section-tabs";
import { cn } from "@/lib/utils";
import { UserPreferencesProvider } from "@/components/providers/user-preferences-provider";
import { SampleDataNotice } from "@/components/shared/sample-data-notice";

const SIDEBAR_STORAGE_KEY = "marketpulse-sidebar-collapsed";
const subscribeSidebarPreference = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("marketpulse-sidebar", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("marketpulse-sidebar", callback);
  };
};
const getSidebarPreference = () => window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
const getServerSidebarPreference = () => false;

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const sidebarCollapsed = useSyncExternalStore(subscribeSidebarPreference, getSidebarPreference, getServerSidebarPreference);
  const pathname = usePathname();
  const sampleDataPrefixes = [
    "/discover/categories", "/discover/coins", "/discover/exchanges", "/discover/pools", "/discover/tokens",
    "/wallet-explorer", "/portfolio", "/treasury",
    "/markets/compare", "/defi/dex", "/defi/networks", "/defi/screener",
    "/defi/transactions", "/defi/pools/new", "/defi/pools/trending",
  ];
  const isSampleOnchainDetail = !pathname.includes("__") && (/^\/defi\/tokens\/[^/]+$/.test(pathname) || /^\/defi\/pools\/[^/]+$/.test(pathname));
  const usesSampleData = sampleDataPrefixes.some((prefix) => pathname.startsWith(prefix)) || isSampleOnchainDetail || (pathname.startsWith("/defi/tokens/") && pathname.endsWith("/holders"));

  const toggleSidebar = () => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(!sidebarCollapsed));
    window.dispatchEvent(new Event("marketpulse-sidebar"));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () => Array.from(drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])') ?? []);
    focusable()[0]?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [open]);

  return (
    <UserPreferencesProvider>
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      {/* Desktop sidebar */}
      <aside className={`sidebar-frame fixed inset-y-0 left-0 z-40 hidden border-r transition-[width] duration-200 md:block ${sidebarCollapsed ? "w-[76px]" : "w-[76px] xl:w-[272px]"}`}>
        <Suspense fallback={null}><Sidebar collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} /></Suspense>
      </aside>

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-50 md:hidden", open ? "visible" : "invisible")} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={cn("absolute inset-0 bg-[var(--overlay)] transition-opacity", open ? "opacity-100" : "opacity-0")} />
        <aside ref={drawerRef} id="mobile-navigation" role="dialog" aria-modal={open} aria-label="Primary navigation" className={cn("sidebar-frame absolute inset-y-0 left-0 w-[284px] max-w-[85vw] shadow-pop transition-transform duration-200", open ? "translate-x-0" : "-translate-x-full")}>
          <Suspense fallback={null}><Sidebar onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} /></Suspense>
        </aside>
      </div>

      <div className={`app-canvas market-workspace flex min-h-screen min-w-0 flex-col transition-[padding] duration-200 ${sidebarCollapsed ? "md:pl-[76px]" : "md:pl-[76px] xl:pl-[272px]"}`}>
        <Header onMenu={() => setOpen(true)} />
        <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1600px] flex-none space-y-5 px-4 py-5 sm:px-6 lg:px-8 2xl:px-10">
          <Suspense fallback={null}><SectionTabs /></Suspense>
          {usesSampleData && <SampleDataNotice />}
          {children}
        </main>
        <footer className="border-t border-line/70 px-4 py-5 text-center text-xs leading-5 text-muted sm:px-6 lg:px-8">
          Â© 2026 MarketPulse{process.env.NODE_ENV !== "production" && " Â· Preview environment; some sections use sample data."}
        </footer>
      </div>
    </div>
    </UserPreferencesProvider>
  );
}

