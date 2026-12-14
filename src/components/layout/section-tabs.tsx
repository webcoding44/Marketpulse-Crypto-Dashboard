"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { findGroup, isLeafActive } from "@/lib/navigation/nav";
import { cn } from "@/lib/utils";

/** Sub-navigation for the current section – derived from the nav config so every page stays reachable. */
export function SectionTabs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const group = findGroup(pathname);
  if (!group || group.children.length < 2 || group.id === "markets") return null;
  return (
    <nav aria-label={`${group.label} sections`} className="mp-section-nav no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="mp-section-tabs flex w-max items-center gap-1 border-b border-line">
        {group.children.map((c) => {
          const on = isLeafActive(c, pathname, searchParams.toString());
          return (
            <li key={c.label}>
              <Link
                href={c.href}
                aria-current={on ? "page" : undefined}
                className={cn("mp-section-tab flex min-h-11 items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[13px] font-medium transition-colors", on ? "text-primary" : "text-muted hover:text-ink")}
              >
                {c.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
