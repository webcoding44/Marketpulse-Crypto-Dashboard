"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search } from "lucide-react";
import { Breadcrumbs } from "./breadcrumbs";
import { ThemeToggleButton } from "./theme-toggle";
import { SearchInput } from "@/components/shared/search-input";

export function Header({ onMenu }: { onMenu: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const submitSearch = () => {
    const value = query.trim();
    if (value) router.push(`/discover?q=${encodeURIComponent(value)}`);
  };
  const iconBtn = "relative inline-flex size-11 items-center justify-center rounded-xl border border-line bg-card text-muted transition-colors hover:bg-soft hover:text-ink";

  return (
    <header className="mp-topbar sticky top-0 z-30 flex min-h-[64px] items-center gap-3 border-b border-line px-4 sm:px-6 lg:px-8">
      <button type="button" onClick={onMenu} aria-label="Open navigation" className={`${iconBtn} mp-topbar-menu md:hidden`}>
        <Menu className="size-[18px]" />
      </button>
      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>
      <SearchInput inputRef={inputRef} value={query} onChange={setQuery} onEnter={submitSearch} placeholder="Search coins, tokens, pools, exchanges…" ariaLabel="Global search" shortcut="Ctrl K" size="lg" className="hidden min-w-0 flex-[1.5] md:flex md:max-w-3xl" />
      <Link href="/discover" aria-label="Open global search" className={`${iconBtn} md:hidden`}>
        <Search className="size-[18px]" />
      </Link>
      <ThemeToggleButton />
    </header>
  );
}
