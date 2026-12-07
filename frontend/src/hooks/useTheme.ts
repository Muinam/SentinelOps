// useTheme.ts
// Is file ka kaam: light/dark theme badalna aur yaad rakhna. Shuruati theme index.html ka chhota script lagata hai.

import { useCallback, useState } from "react";
import { THEME_KEY } from "../lib/storage";

export type Theme = "light" | "dark";

export function useTheme() {
  // Abhi ka theme (index.html ke script ne <html data-theme> me rakha hai)
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"));

  // Theme palto
  const toggle = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === "dark" ? "light" : "dark"; // Ulta
      document.documentElement.dataset.theme = next; // Page par lagao
      try {
        localStorage.setItem(THEME_KEY, next); // Yaad rakho
      } catch {
        // Storage band ho to koi baat nahi
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}
