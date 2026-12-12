"use client";
import { useSyncExternalStore } from "react";
import { mono, type MonoName, type ModeName } from "./tokens";

const MODE_KEY = "interspan-mode";
const MONO_KEY = "interspan-mono";

/** Runs in <head>, before the first paint: the mode and mono saved last time, else the system's mode and Respan Mono. */
export const modeScript = `try{var d=document.documentElement.dataset;d.mode=localStorage.getItem("${MODE_KEY}")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var m=localStorage.getItem("${MONO_KEY}");if(m)d.mono=m}catch(e){}`;

const watch = (attribute: string) => (change: () => void) => {
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });
  return () => observer.disconnect();
};
const watchMode = watch("data-mode");
const watchMono = watch("data-mono");
const readMode = (): ModeName => (document.documentElement.dataset.mode === "dark" ? "dark" : "light");

/** The mode the site is in, read from <html>. Undefined until the page runs in a browser. */
export function useMode(): ModeName | undefined {
  return useSyncExternalStore(watchMode, readMode, () => undefined);
}

/** Turns the whole site light or dark and remembers the choice. Every color changes at once: transitions are held for the two frames the switch takes. */
export function chooseMode(name: ModeName) {
  const root = document.documentElement;
  root.dataset.switching = "";
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.switching));
  root.dataset.mode = name;
  // Storage can be refused (private windows, blocked cookies): the mode still changes, it is only not remembered.
  try {
    localStorage.setItem(MODE_KEY, name);
  } catch {}
}

/**
 * Switches the whole site between light and dark. It is one toggle named Dark: pressed, in ink, while the page is dark;
 * soft while it is light. The word never changes, so it never reads as the mode a click would turn on.
 */
export function ModeSwitch() {
  const mode = useMode();
  return (
    <button
      type="button"
      className="interspan-link interspan-mode-switch"
      data-variant="subtle"
      data-ready={mode ? "" : undefined}
      aria-pressed={mode ? mode === "dark" : undefined}
      aria-label="Dark mode"
      onClick={() => chooseMode(mode === "dark" ? "light" : "dark")}
    >
      Dark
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
  try {
    localStorage.setItem(MONO_KEY, name);
  } catch {}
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
