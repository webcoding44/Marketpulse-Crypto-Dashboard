"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useTheme as useNextTheme } from "next-themes";
import { useUserPreferences } from "@/components/providers/user-preferences-provider";

export function useTheme() {
  const { resolvedTheme, setTheme } = useNextTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";
  const set = (value: boolean) => setTheme(value ? "dark" : "light");
  return { dark, set, mounted };
}

export function ThemeToggleRow() {
  const { dark, set, mounted } = useTheme();
  return (
    <div className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium text-muted">
      <span className="flex items-center gap-3">
        {dark ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
        {mounted ? (dark ? "Dark Mode" : "Light Mode") : "Theme"}
      </span>
      <Switch checked={dark} onChange={set} label="Toggle dark mode" disabled={!mounted} />
    </div>
  );
}

export function ThemeToggleButton() {
  const { dark, set, mounted } = useTheme();
  const { preferences, ready, savePreferences } = useUserPreferences();
  function toggleTheme() {
    if (!ready) return;
    const theme = dark ? "light" : "dark";
    set(theme === "dark");
    void savePreferences({ ...preferences, theme });
  }
  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark}
      title={dark ? "Switch to light theme" : "Switch to dark theme"}
      disabled={!mounted || !ready}
      onClick={toggleTheme}
      className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-muted transition-[color,background-color,border-color,transform] duration-200 hover:bg-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-default"
    >
      <Sun aria-hidden="true" className={`absolute size-[18px] transition-[opacity,transform] duration-300 ${dark ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
      <Moon aria-hidden="true" className={`absolute size-[18px] transition-[opacity,transform] duration-300 ${dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"}`} />
    </button>
  );
}
