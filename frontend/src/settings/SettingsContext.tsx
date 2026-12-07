// SettingsContext.tsx
// Is file ka kaam: insaan ki pasand (auto-refresh ka waqt, approver ka naam) yaad rakhna.

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { loadPreferences, savePreferences, type Preferences } from "../lib/storage";

interface SettingsValue {
  preferences: Preferences; // Abhi ki pasand
  update: (patch: Partial<Preferences>) => void; // Kuch badlo
  refreshMs: number | false; // TanStack Query ke liye: milliseconds ya false (band)
}

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(() => loadPreferences()); // Saved pasand

  // Pasand badlo aur save karo
  const update = useCallback((patch: Partial<Preferences>) => {
    setPreferences((current) => {
      const next = { ...current, ...patch }; // Purani + naye badlav
      savePreferences(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ preferences, update, refreshMs: preferences.refreshSeconds > 0 ? preferences.refreshSeconds * 1000 : (false as const) }),
    [preferences, update],
  );
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used inside SettingsProvider");
  return context;
}
