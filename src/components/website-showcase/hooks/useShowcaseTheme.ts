import { useCallback, useState } from "react";

const THEME_STORAGE_KEY = "ladydebug-theme";

export type ShowcaseTheme = "light" | "dark";

export function readStoredShowcaseTheme(): ShowcaseTheme {
  if (typeof window === "undefined") return "light";
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function useShowcaseTheme(): { theme: ShowcaseTheme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<ShowcaseTheme>(readStoredShowcaseTheme);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: ShowcaseTheme = current === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions in private browsing modes.
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
