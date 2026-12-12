"use client";
import { useEffect, useState } from "react";
import type { ThemeName } from "./tokens";

const KEY = "paper-theme";

/** Runs in <head>, before the first paint: the theme saved last time, else the one the system asks for. */
export const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem("${KEY}")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

/** Switches the whole site between light and dark and remembers the choice. It names the theme a click turns on. */
export function ThemeSwitch() {
  const [theme, setTheme] = useState<ThemeName>();
  useEffect(() => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light"), []);
  const next: ThemeName = theme === "dark" ? "light" : "dark";
  const choose = () => {
    document.documentElement.dataset.theme = next;
    localStorage.setItem(KEY, next);
    setTheme(next);
  };
  return (
    <button type="button" className="paper-link paper-theme-switch" data-variant="subtle" data-ready={theme ? "" : undefined} onClick={choose}>
      {next === "dark" ? "Dark" : "Light"}
    </button>
  );
}
