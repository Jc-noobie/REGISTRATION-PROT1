"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.classList.contains("dark") ? "light" : "dark";
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next);
    } catch (error) {
      // ignore storage failures (private mode)
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        aria-label="Toggle color theme"
        title="Toggle color theme"
      >
        <Moon className="dark:hidden" />
        <Sun className="hidden dark:block" />
      </Button>
    </div>
  );
}
