"use client";

import { Moon, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type ThemeChoice = "light" | "dark";

const STORAGE_KEY = "rs-theme";

/** Pages built for dark mode. Everything else (cart, checkout, admin) stays light. */
export const DARK_READY: readonly string[] = ["/", "/gallery", "/products", "/spin"];

export function themeAppliesTo(pathname: string): boolean {
  return DARK_READY.some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(`${p}/`)));
}

/** Runs before first paint so a dark visitor never sees a white flash. */
export const THEME_BOOT_SCRIPT = `(function(){try{var ok=${JSON.stringify(DARK_READY)};var p=location.pathname;var on=ok.some(function(x){return x==="/"?p==="/":p===x||p.indexOf(x+"/")===0});var c=localStorage.getItem("${STORAGE_KEY}");var t=c||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=on?t:"light"}catch(e){}})()`;

type ThemeContextValue = { theme: ThemeChoice; toggle: () => void; available: boolean };
const ThemeContext = createContext<ThemeContextValue>({ theme: "light", toggle: () => {}, available: false });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [choice, setChoice] = useState<ThemeChoice>("light");
  const available = themeAppliesTo(pathname);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    setChoice(saved === "dark" || saved === "light" ? saved : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }, []);

  const theme: ThemeChoice = available ? choice : "light";
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = useCallback(() => {
    setChoice((c) => {
      const next = c === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ theme, toggle, available }), [theme, toggle, available]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

/** Moon and sun button for the header. Hidden on pages that have no dark mode. */
export function ThemeToggle() {
  const { theme, toggle, available } = useTheme();
  if (!available) return null;
  const dark = theme === "dark";
  return (
    <button aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="rv-iconbtn" onClick={toggle} type="button">
      {dark ? <Sun aria-hidden size={22} strokeWidth={1.9} /> : <Moon aria-hidden size={22} strokeWidth={1.9} />}
    </button>
  );
}
