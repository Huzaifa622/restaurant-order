"use client";

import { useState, useEffect, useCallback } from "react";

export type Theme = "light" | "dark" | "system";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";
  return (localStorage.getItem("quinta-theme") as Theme) ?? "system";
}

function applyTheme(theme: Theme) {
  const resolved = theme === "system" ? getSystemTheme() : theme;
  document.documentElement.setAttribute("data-theme", resolved);
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("system");

  // Read stored preference on mount
  useEffect(() => {
    setThemeState(getStoredTheme());
  }, []);

  // Listen for OS preference changes (only when theme is "system")
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      if (getStoredTheme() === "system") applyTheme("system");
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    if (next === "system") {
      localStorage.removeItem("quinta-theme");
    } else {
      localStorage.setItem("quinta-theme", next);
    }
    applyTheme(next);
  }, []);

  const toggle = useCallback(() => {
    const current = getStoredTheme();
    // system → dark → light → dark → light …
    if (current === "system") {
      const sys = getSystemTheme();
      setTheme(sys === "dark" ? "light" : "dark");
    } else if (current === "dark") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  }, [setTheme]);

  const resolved: "light" | "dark" = theme === "system" ? getSystemTheme() : theme;

  return { theme, resolved, setTheme, toggle };
}
