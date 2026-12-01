"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useTheme as useNextTheme } from "next-themes";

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
