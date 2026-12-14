"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search } from "lucide-react";
import { Breadcrumbs } from "./breadcrumbs";
import { SearchInput } from "@/components/shared/search-input";

export function Header({ onMenu }: { onMenu: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const go = () => q.trim() && router.push(`/discover?q=${encodeURIComponent(q.trim())}`);
  const iconBtn = "relative inline-flex size-11 items-center justify-center rounded-xl border border-line bg-card text-muted transition-colors hover:bg-soft hover:text-ink";

  return (
    <header className="mp-topbar sticky top-0 z-30 flex min-h-[68px] items-center gap-3 border-b border-line px-4 sm:px-6 lg:px-8">
      <button type="button" onClick={onMenu} aria-label="Open navigation" className={`${iconBtn} mp-topbar-menu md:hidden`}>
        <Menu className="size-[18px]" />
      </button>
      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>

      <SearchInput inputRef={ref} value={q} onChange={setQ} onEnter={go} placeholder="Search markets, assets, pools…" ariaLabel="Global search" shortcut="Ctrl/⌘ K" size="lg" className="mp-global-search hidden min-w-0 flex-[1.4] md:flex md:max-w-[560px]" />
      <Link href="/discover" aria-label="Search" className={`${iconBtn} md:hidden`}>
        <Search className="size-[18px]" />
      </Link>
    </header>
  );
}
