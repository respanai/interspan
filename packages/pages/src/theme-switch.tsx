"use client";
import { useSyncExternalStore } from "react";
import { mono, type MonoName, type ThemeName } from "./tokens";

const THEME_KEY = "interspan-theme";
const MONO_KEY = "interspan-mono";

/** Runs in <head>, before the first paint: the theme and mono saved last time, else the system's theme and Respan Mono. */
export const themeScript = `try{var d=document.documentElement.dataset;d.theme=localStorage.getItem("${THEME_KEY}")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var m=localStorage.getItem("${MONO_KEY}");if(m)d.mono=m}catch(e){}`;

const watch = (attribute: string) => (change: () => void) => {
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });
  return () => observer.disconnect();
};
const watchTheme = watch("data-theme");
const watchMono = watch("data-mono");
const readTheme = (): ThemeName => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** The theme the site is in, read from <html>. Undefined until the page runs in a browser. */
export function useTheme(): ThemeName | undefined {
  return useSyncExternalStore(watchTheme, readTheme, () => undefined);
}

/** Turns the whole site light or dark and remembers the choice. Every color changes at once: transitions are held for the two frames the switch takes. */
export function chooseTheme(name: ThemeName) {
  const root = document.documentElement;
  root.dataset.switching = "";
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.switching));
  root.dataset.theme = name;
  localStorage.setItem(THEME_KEY, name);
}

/** Switches the whole site between light and dark. It names the theme a click turns on. */
export function ThemeSwitch() {
  const theme = useTheme();
  const next: ThemeName = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="interspan-link interspan-theme-switch" data-variant="subtle" data-ready={theme ? "" : undefined} onClick={() => chooseTheme(next)}>
      {next === "dark" ? "Dark" : "Light"}
    </button>
  );
}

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
