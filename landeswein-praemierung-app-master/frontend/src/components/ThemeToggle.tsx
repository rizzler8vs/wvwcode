"use client";

import React, { useEffect, useState } from "react";
import {
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import {
  applyDarkMode,
  applyLightMode,
  applySystemMode,
  applyTheme,
} from "@/lib/theme";

export default function ThemeToggle() {
  const [currentTheme, setCurrentTheme] = useState<"light" | "dark" | "system">(
    () => {
      if (typeof window !== "undefined") {
        if (localStorage.theme === "dark") return "dark";
        if (localStorage.theme === "light") return "light";
      }
      return "system";
    }
  );

  useEffect(() => {
    applyTheme();

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (!("theme" in localStorage)) {
        applyTheme();
        setCurrentTheme("system");
      }
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const handleApplyLightMode = () => {
    applyLightMode();
    setCurrentTheme("light");
  };

  const handleApplyDarkMode = () => {
    applyDarkMode();
    setCurrentTheme("dark");
  };

  const handleApplySystemMode = () => {
    applySystemMode();
    setCurrentTheme("system");
  };

  const getButtonClasses = (themeMode: "light" | "dark" | "system") => {
    const base =
      "relative inline-flex items-center px-3 py-2 text-sm font-semibold inset-ring-1 focus:z-10 ";
    const active =
      "bg-red-600 text-white dark:bg-red-700 dark:text-white inset-ring-red-600 dark:inset-ring-red-700";
    const inactive =
      "bg-white text-gray-900 inset-ring-gray-300 hover:bg-gray-50 dark:bg-white/10 dark:text-white dark:inset-ring-gray-700 dark:hover:bg-white/20";

    return `${base} ${currentTheme === themeMode ? active : inactive}`;
  };

  return (
    <span className="isolate inline-flex rounded-md shadow-xs dark:shadow-none">
      <button
        type="button"
        className={`rounded-l-md ${getButtonClasses("system")}`}
        onClick={handleApplySystemMode}
        title="System-Theme verwenden"
      >
        <ComputerDesktopIcon className="size-4" />
      </button>
      <button
        type="button"
        className={`-ml-px ${getButtonClasses("light")}`}
        onClick={handleApplyLightMode}
        title="Helles Theme verwenden"
      >
        <SunIcon className="size-4" />
      </button>
      <button
        type="button"
        className={`-ml-px rounded-r-md ${getButtonClasses("dark")}`}
        onClick={handleApplyDarkMode}
        title="Dunkles Theme verwenden"
      >
        <MoonIcon className="size-4" />
      </button>
    </span>
  );
}
