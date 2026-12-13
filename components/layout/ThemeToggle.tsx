"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { isSiteTheme, themeMediaQuery, themeStorageKey, type SiteTheme } from "@/lib/theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<SiteTheme>();
  const preference = useRef<SiteTheme | undefined>(undefined);

  useEffect(() => {
    const media = window.matchMedia(themeMediaQuery);

    function applyTheme() {
      const effective = preference.current ?? (media.matches ? "dark" : "light");
      document.documentElement.dataset.theme = effective;
      setTheme(effective);
    }

    try {
      const saved = localStorage.getItem(themeStorageKey);
      if (isSiteTheme(saved)) preference.current = saved;
    } catch { /* The toggle remains usable when storage is blocked. */ }

    function syncStorage(event: StorageEvent) {
      if (event.key !== themeStorageKey && event.key !== null) return;
      try {
        if (event.storageArea !== window.localStorage) return;
      } catch { return; }
      preference.current = isSiteTheme(event.newValue) ? event.newValue : undefined;
      applyTheme();
    }

    applyTheme();
    media.addEventListener("change", applyTheme);
    window.addEventListener("storage", syncStorage);
    return () => {
      media.removeEventListener("change", applyTheme);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  const next = theme === "dark" ? "light" : "dark";
  function change() {
    preference.current = next;
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(themeStorageKey, next); } catch { /* Keep the in-document choice. */ }
  }

  const Icon = next === "light" ? Sun : Moon;
  const label = theme ? `Theme: ${theme}. Switch to ${next} mode` : "Theme selection requires JavaScript. Without it, your device preference is used.";
  return <button className="theme-toggle" type="button" disabled={!theme} onClick={change} aria-label={label} title={label}><Icon size={18} aria-hidden="true" /></button>;
}
