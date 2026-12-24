"use client";

import { Menu } from "lucide-react";
import { Breadcrumbs } from "./breadcrumbs";
import { ThemeToggleButton } from "./theme-toggle";

export function Header({ onMenu }: { onMenu: () => void }) {
  const iconBtn = "relative inline-flex size-11 items-center justify-center rounded-xl border border-line bg-card text-muted transition-colors hover:bg-soft hover:text-ink";

  return (
    <header className="mp-topbar sticky top-0 z-30 flex min-h-[64px] items-center gap-3 border-b border-line px-4 sm:px-6 lg:px-8">
      <button type="button" onClick={onMenu} aria-label="Open navigation" className={`${iconBtn} mp-topbar-menu md:hidden`}>
        <Menu className="size-[18px]" />
      </button>
      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>
      <ThemeToggleButton />
    </header>
  );
}
