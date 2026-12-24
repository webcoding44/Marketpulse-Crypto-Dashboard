"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { DEFAULT_PREFERENCES, type UserPreferences } from "@/lib/account/preferences";

interface PreferencesContextValue {
  preferences: UserPreferences;
  ready: boolean;
  savePreferences: (next: UserPreferences) => Promise<{ error?: string }>;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function UserPreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);
  const [hasServerPreferences, setHasServerPreferences] = useState(false);
  const { setTheme } = useTheme();

  useEffect(() => {
    let active = true;
    void fetch("/api/account/preferences", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load your preferences");
        const value = await response.json() as UserPreferences;
        if (active) setHasServerPreferences(true);
        return value;
      })
      .then((value) => {
        if (active) setPreferences(value);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready && hasServerPreferences) setTheme(preferences.theme);
  }, [ready, hasServerPreferences, preferences.theme, setTheme]);

  const savePreferences = useCallback(async (next: UserPreferences) => {
    try {
      const response = await fetch("/api/account/preferences", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(next),
      });
      const body = await response.json();
      if (!response.ok) return { error: body.error || "Could not save preferences" };
      setPreferences(body as UserPreferences);
      return {};
    } catch {
      return { error: "Could not save preferences. Check your connection and try again." };
    }
  }, []);

  const value = useMemo(() => ({ preferences, ready, savePreferences }), [preferences, ready, savePreferences]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useUserPreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("useUserPreferences must be used inside UserPreferencesProvider");
  return value;
}
