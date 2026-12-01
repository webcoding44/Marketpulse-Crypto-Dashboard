"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { NAV_GROUPS, NAV_TOP, findGroup, isLeafActive } from "@/lib/navigation/nav";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { StatusBadge } from "@/components/ui/status-badge";
import { SidebarProfile } from "@/components/account/sidebar-profile";

function SectionLabel({ children }: { children: string }) {
  return <div className="sidebar-section-label px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-[0.16em]">{children}</div>;
}

const linkBase = "sidebar-nav-link group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium";

export function Sidebar({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeGroup = findGroup(pathname);
  // Manual overrides keyed by group id; the active group is open by default.
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const isOpen = (id: string) => overrides[id] ?? activeGroup?.id === id;

  return (
    <div className="sidebar-surface flex h-full flex-col">
      <div className="sidebar-brand flex h-[76px] shrink-0 items-center justify-between px-5">
        <Logo />
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white lg:hidden">
            <X className="size-5" />
          </button>
        )}
      </div>

      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 pb-4">
        {/* <SectionLabel>Main Menu</SectionLabel> */}
        <ul className="space-y-1">
          {NAV_TOP.map((item) => {
            const on = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={on ? "page" : undefined}
                  className={cn(linkBase, on && "sidebar-nav-link-active font-semibold")}
                >
                  <item.icon className="sidebar-nav-icon size-[18px] shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <SectionLabel>Explore</SectionLabel>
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
                    className={cn(linkBase, "min-w-0 flex-1", parentActive && "sidebar-nav-link-active font-semibold")}
                  >
                    <g.icon className="sidebar-nav-icon size-[18px] shrink-0" />
                    <span className="truncate text-left">{g.label}</span>
                  </Link>
                  {g.children.length > 0 && <button
                    type="button"
                    aria-label={`${open ? "Collapse" : "Expand"} ${g.label} menu`}
                    aria-expanded={open}
                    aria-controls={`nav-${g.id}`}
                    onClick={() => setOverrides((o) => ({ ...o, [g.id]: !open }))}
                    className="sidebar-chevron mr-1 rounded-lg p-2 focus-visible:outline-offset-0"
                  >
                    <ChevronDown className={cn("size-4 transition-transform duration-300", open && "rotate-180")} />
                  </button>}
                </div>
                {g.children.length > 0 && <div className={cn("grid transition-[grid-template-rows,opacity] duration-200 ease-out", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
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
                              "sidebar-subnav-link flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px]",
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

      <div className="sidebar-account-area shrink-0 border-t p-3">
        <SidebarProfile />
      </div>
    </div>
  );
}
