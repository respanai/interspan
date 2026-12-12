"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { mono, type MonoName, type ThemeName } from "./tokens";

const THEME_KEY = "interspan-theme";
const MONO_KEY = "interspan-mono";

/** Runs in <head>, before the first paint: the theme and mono saved last time, else the system's theme and Respan Mono. */
export const themeScript = `try{var d=document.documentElement.dataset;d.theme=localStorage.getItem("${THEME_KEY}")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var m=localStorage.getItem("${MONO_KEY}");if(m)d.mono=m}catch(e){}`;

/** Switches the whole site between light and dark and remembers the choice. It names the theme a click turns on. */
export function ThemeSwitch() {
  const [theme, setTheme] = useState<ThemeName>();
  useEffect(() => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light"), []);
  const next: ThemeName = theme === "dark" ? "light" : "dark";
  const choose = () => {
    // Every color changes at once: transitions are held for the two frames the switch takes.
    const root = document.documentElement;
    root.dataset.switching = "";
    requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.switching));
    root.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    setTheme(next);
  };
  return (
    <button type="button" className="interspan-link interspan-theme-switch" data-variant="subtle" data-ready={theme ? "" : undefined} onClick={choose}>
      {next === "dark" ? "Dark" : "Light"}
    </button>
  );
}

const watchMono = (change: () => void) => {
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mono"] });
  return () => observer.disconnect();
};
const readMono = (): MonoName => (document.documentElement.dataset.mono === "roboto" ? "roboto" : "respan");

/** The mono typeface the page is set in, read from <html>. Undefined until the page runs in a browser. */
export function useMono(): MonoName | undefined {
  return useSyncExternalStore(watchMono, readMono, () => undefined);
}

/** Sets the whole site in one mono typeface and remembers the choice. Load fonts-roboto-mono.css before offering Roboto Mono. */
export function chooseMono(name: MonoName) {
  document.documentElement.dataset.mono = name;
  localStorage.setItem(MONO_KEY, name);
}

/** The two mono typefaces by name, the one in use in ink. Takes the size of the text around it. */
export function MonoSwitch() {
  const current = useMono();
  return (
    <span className="interspan-mono-switch" role="group" aria-label="Mono typeface" data-ready={current ? "" : undefined}>
      {(Object.keys(mono) as MonoName[]).map((name) => (
        <button key={name} type="button" aria-pressed={current === name} onClick={() => chooseMono(name)}>
          {mono[name].name}
        </button>
      ))}
    </span>
  );
}
