"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronDown, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { NAV_GROUPS, NAV_TOP, findGroup, isLeafActive } from "@/lib/navigation/nav";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { StatusBadge } from "@/components/ui/status-badge";
import { SidebarProfile } from "@/components/account/sidebar-profile";

function SectionLabel({ children }: { children: string }) {
  return <div className="sidebar-section-label px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-[0.16em]">{children}</div>;
}

const linkBase = "sidebar-nav-link group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium";

export function Sidebar({ onNavigate, onClose, collapsed = false, onToggleCollapse }: { onNavigate?: () => void; onClose?: () => void; collapsed?: boolean; onToggleCollapse?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeGroup = findGroup(pathname);
  // Manual overrides keyed by group id; the active group is open by default.
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const isOpen = (id: string) => overrides[id] ?? activeGroup?.id === id;

  return (
    <div className={cn("sidebar-surface sidebar-adaptive flex h-full min-h-0 flex-col", collapsed && "sidebar-collapsed")}>
      <div className={`sidebar-brand relative flex h-[76px] shrink-0 items-center ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}>
        <Logo compact={collapsed} />
        {onToggleCollapse && <button type="button" onClick={onToggleCollapse} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} className={`sidebar-chevron hidden size-8 items-center justify-center rounded-lg md:flex ${collapsed ? "absolute right-1 top-1 size-6" : ""}`}>
          {collapsed ? <PanelLeftOpen className="size-3.5" /> : <PanelLeftClose className="size-4" />}
        </button>}
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close menu" className="inline-flex size-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink lg:hidden">
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav aria-label="Primary" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
        {/* <SectionLabel>Main Menu</SectionLabel> */}
        <ul className={`space-y-1 ${collapsed ? "pt-2" : ""}`}>
          {NAV_TOP.map((item) => {
            const on = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={on ? "page" : undefined}
                  title={item.label}
                  className={cn(linkBase, collapsed && "justify-center px-0", on && "sidebar-nav-link-active font-semibold")}
                >
                  <item.icon className="sidebar-nav-icon size-[18px] shrink-0" />
                  <span className={collapsed ? "hidden" : "sidebar-link-label"}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {!collapsed && <SectionLabel>Explore</SectionLabel>}
        <ul className="space-y-1">
          {NAV_GROUPS.map((g) => {
            const open = isOpen(g.id);
            const current = activeGroup?.id === g.id;
            const parentActive = pathname === g.href && (!searchParams.has("tab") || searchParams.get("tab") === "all");
            return (
              <li key={g.id}>
                <div className={cn("sidebar-nav-group group/nav flex items-center rounded-xl", parentActive && "sidebar-nav-group-active")}>
                  <Link
                    href={g.href}
                    onClick={onNavigate}
                    aria-current={parentActive ? "page" : undefined}
                    title={g.label}
                    className={cn(linkBase, "min-w-0 flex-1", collapsed && "justify-center px-0", parentActive && "sidebar-nav-link-active font-semibold")}
                  >
                    <g.icon className="sidebar-nav-icon size-[18px] shrink-0" />
                    {!collapsed && <span className="truncate text-left">{g.label}</span>}
                  </Link>
                  {!collapsed && g.children.length > 0 && <button
                    type="button"
                    aria-label={`${open ? "Collapse" : "Expand"} ${g.label} menu`}
                    aria-expanded={open}
                    aria-controls={`nav-${g.id}`}
                    onClick={() => setOverrides((o) => ({ ...o, [g.id]: !open }))}
                    className="sidebar-chevron mr-1 inline-flex size-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-offset-0"
                  >
                    <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} />
                  </button>}
                </div>
                {!collapsed && g.children.length > 0 && <div className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <div className="overflow-hidden">
                  <ul id={`nav-${g.id}`} className="sidebar-subnav ml-[21px] mt-1 space-y-0.5 border-l pl-3">
                    {g.children.map((c) => {
                      const on = isLeafActive(c, pathname, searchParams.toString());
                      return (
                        <li key={c.label}>
                          <Link
                            href={c.href}
                            onClick={onNavigate}
                            aria-current={on ? "page" : undefined}
                            className={cn(
                              "sidebar-subnav-link flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px]",
                              on && "sidebar-subnav-link-active font-semibold",
                            )}
                          >
                            <span className="truncate">{c.label}</span>
                            {c.badge && <StatusBadge tone="success">{c.badge}</StatusBadge>}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  </div>
                </div>}
              </li>
            );
          })}
        </ul>

      </nav>

      <div className={`sidebar-account-area shrink-0 border-t ${collapsed ? "p-2" : "p-3"}`}>
        <SidebarProfile collapsed={collapsed} />
      </div>
    </div>
  );
}
