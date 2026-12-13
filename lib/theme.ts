export type SiteTheme = "light" | "dark";
export const themeStorageKey = "ilws-theme";
export const themeMediaQuery = "(prefers-color-scheme: dark)";

export function isSiteTheme(value: string | null | undefined): value is SiteTheme {
  return value === "light" || value === "dark";
}

/** Runs before page paint. A blocked storage read falls back to the system theme. */
export const themeBootstrap = `(function(){var t;try{t=localStorage.getItem('${themeStorageKey}')}catch(e){}document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('${themeMediaQuery}').matches?'dark':'light'})()`;
