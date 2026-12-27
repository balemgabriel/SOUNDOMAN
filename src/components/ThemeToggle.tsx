"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { PRESS_STATE } from "@/lib/constants";

type Theme = "light" | "dark";

const STORAGE_KEY = "soundoman:theme:v1";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const initial = getInitialTheme();
    setTheme(initial);
    applyTheme(initial);
    setMounted(true);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures.
    }
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "LIGHT MODE" : "DARK MODE"}
      className={`relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--surface-muted)] ${PRESS_STATE}`}
    >
      <span
        className={`absolute transition-all duration-300 ${
          isDark
            ? "translate-y-0 rotate-0 scale-100 opacity-100"
            : "-translate-y-6 -rotate-90 scale-50 opacity-0"
        }`}
      >
        <Moon className="h-5 w-5 stroke-[2.5] text-[var(--lime)]" aria-hidden="true" />
      </span>
      <span
        className={`absolute transition-all duration-300 ${
          isDark
            ? "translate-y-6 rotate-90 scale-50 opacity-0"
            : "translate-y-0 rotate-0 scale-100 opacity-100"
        }`}
      >
        <Sun className="h-5 w-5 stroke-[2.5] text-[var(--yellow)]" aria-hidden="true" />
      </span>
      <span className="sr-only">
        {mounted ? (isDark ? "Dark mode" : "Light mode") : "Theme"}
      </span>
    </button>
  );
}
