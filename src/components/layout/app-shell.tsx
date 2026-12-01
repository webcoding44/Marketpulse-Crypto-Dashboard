"use client";

import { Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { SectionTabs } from "./section-tabs";
import { cn } from "@/lib/utils";
import { UserPreferencesProvider } from "@/components/providers/user-preferences-provider";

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
  const sidebarCollapsed = useSyncExternalStore(subscribeSidebarPreference, getSidebarPreference, getServerSidebarPreference);
  const pathname = usePathname();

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
        <aside className={cn("sidebar-frame absolute inset-y-0 left-0 w-[284px] max-w-[85vw] shadow-pop transition-transform duration-200", open ? "translate-x-0" : "-translate-x-full")}>
          <Suspense fallback={null}><Sidebar onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} /></Suspense>
        </aside>
      </div>

      <div className={`app-canvas flex min-h-screen min-w-0 flex-col transition-[padding] duration-200 ${sidebarCollapsed ? "md:pl-[76px]" : "md:pl-[76px] xl:pl-[272px]"}`}>
        <Header onMenu={() => setOpen(true)} />
        <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1600px] flex-none space-y-5 px-4 py-5 sm:px-6 lg:px-8 2xl:px-10">
          <Suspense fallback={null}><SectionTabs /></Suspense>
          {children}
        </main>
        <footer className="border-t border-line/70 px-4 py-5 text-center text-xs leading-5 text-muted sm:px-6 lg:px-8">
          © 2026 MarketPulse{process.env.NODE_ENV !== "production" && " · Preview environment; some sections use sample data."}
        </footer>
      </div>
    </div>
    </UserPreferencesProvider>
  );
}
