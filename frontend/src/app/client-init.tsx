"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/store";

export default function ClientInit({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((state) => state.initialize);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 1. Initialize Auth Store
    initialize();

    // 2. Initialize Theme
    const savedTheme = localStorage.getItem("careeros_theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (savedTheme === "dark" || (!savedTheme && systemPrefersDark)) {
      document.body.classList.add("dark-theme");
    } else {
      document.body.classList.remove("dark-theme");
    }

    setMounted(true);
  }, [initialize]);

  // Prevent flash by matching server side render until client mounts
  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-50" />
    );
  }

  return <>{children}</>;
}
