import { createSignal, For, onCleanup, onMount, type Accessor } from "solid-js";
import { isServer } from "solid-js/web";
import { mono, type MonoName, type ModeName } from "./tokens";
import { Tooltip } from "./tooltip";
import { Segmented } from "./segmented";
import { say } from "./words";

const MODE_KEY = "interspan-mode";
const MONO_KEY = "interspan-mono";
export const THEME_KEY = "interspan-theme";

/** The reader's choice of mode: `system` follows their device, light or dark at any hour, and is where everyone starts. */
export type ModeChoice = "system" | ModeName;

const SYSTEM_DARK = "(prefers-color-scheme: dark)";

/** The script for <head> when a site opens in a mode of its own until the reader picks one:
 * `createModeScript({ start: "light" })` shows light to a first visit and to anyone who never chose. Every pick (light,
 * dark or System) is remembered, so System once chosen follows the device from then on. */
export function createModeScript(options: { start: ModeChoice }): string {
  const start = options.start;
  return `var d=document.documentElement.dataset;addEventListener("pointerdown",function(){d.input="pointer"},true);addEventListener("keydown",function(e){if(/^(Tab|Arrow|Home$|End$|Page)/.test(e.key))d.input="keyboard"},true);try{var q=matchMedia("${SYSTEM_DARK}");var r=function(h){var c=localStorage.getItem("${MODE_KEY}");c=c==="light"||c==="dark"||c==="system"?c:"${start}";var n=c==="system"?(q.matches?"dark":"light"):c;if(h&&d.mode!==n){d.switching="";requestAnimationFrame(function(){requestAnimationFrame(function(){delete d.switching})})}d.modeChoice=c;d.mode=n;var m=localStorage.getItem("${MONO_KEY}");if(m)d.mono=m;var t=localStorage.getItem("${THEME_KEY}");if(t)d.theme=t;else delete d.theme};r();q.addEventListener("change",function(e){if(d.modeChoice==="system")d.mode=e.matches?"dark":"light"});addEventListener("storage",function(e){if(e.key===null||e.key==="${MODE_KEY}"||e.key==="${MONO_KEY}"||e.key==="${THEME_KEY}")r(1)});addEventListener("pageshow",function(e){if(e.persisted)r(1)})}catch(e){}`;
}

/** Runs in <head>, before the first paint: the mode chosen last time, else the system's, which it keeps following while the
 * choice is system (the device turning dark at sunset turns the page with it). Then the mono and the theme chosen last time. It also
 * notes on <html> whether a pointer or the keyboard last moved focus, so a click never leaves a focus ring. A choice made in
 * another tab, or in another app on the same domain, reaches this one at once, and so does one made while this page sat in
 * the back/forward cache. */
export const modeScript = createModeScript({ start: "system" });

/** An attribute of <html> as a signal: undefined on the server and until the page mounts, then kept current. */
function watchRoot<T>(attribute: string, read: () => T): Accessor<T | undefined> {
  const [value, setValue] = createSignal<T>();
  if (isServer) return value;
  onMount(() => {
    setValue(() => read());
    const observer = new MutationObserver(() => setValue(() => read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: [attribute] });
    onCleanup(() => observer.disconnect());
  });
  return value;
}

const readMode = (): ModeName => (document.documentElement.dataset.mode === "dark" ? "dark" : "light");

/** The mode the site is in, read from <html>. Undefined until the page runs in a browser. */
export function createMode(): Accessor<ModeName | undefined> {
  return watchRoot("data-mode", readMode);
}

const readChoice = (): ModeChoice => {
  const choice = document.documentElement.dataset.modeChoice;
  return choice === "light" || choice === "dark" ? choice : "system";
};

/** The reader's choice, read from <html>: system until they pick light or dark. Undefined until the page runs in a browser. */
export function createModeChoice(): Accessor<ModeChoice | undefined> {
  return watchRoot("data-mode-choice", readChoice);
}

/** Turns the whole site light or dark, or back to following the system, and remembers the choice. Every color changes at
 * once: transitions are held for the two frames the switch takes. */
export function chooseMode(choice: ModeChoice) {
  const root = document.documentElement;
  root.dataset.switching = "";
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.switching));
  root.dataset.mode = choice === "system" ? (matchMedia(SYSTEM_DARK).matches ? "dark" : "light") : choice;
  root.dataset.modeChoice = choice;
  // Storage can be refused (private windows, blocked cookies): the mode still changes, it is only not remembered.
  try {
    localStorage.setItem(MODE_KEY, choice);
  } catch {}
}

const choices = (): { value: ModeChoice; label: string }[] => [
  { value: "system", label: say("System") },
  { value: "light", label: say("Light") },
  { value: "dark", label: say("Dark") },
];

/**
 * The mode as a setting, for an app's Settings: System, Light or Dark, System until the reader picks. An app keeps the
 * choice here and nowhere else: no switch in its sidebar or on its way in. Nothing is chosen until the page knows the
 * choice, so the wrong one never shows. Needs modeScript in <head> to follow the system while System is chosen.
 */
export function ModeSetting() {
  const choice = createModeChoice();
  return <Segmented label={say("Mode")} options={choices()} value={choice() ?? ""} onChange={(value) => chooseMode(value as ModeChoice)} />;
}

/**
 * Switches the whole site between light and dark: an icon button the size of an icon link, a sun while the page is light and a
 * moon while it is dark. Its name, read out and shown on hover and focus, says what a click does. It stays hidden until it
 * knows the mode, so it never shows the wrong drawing, and the mode follows the system until the first click.
 */
export function ModeSwitch() {
  const mode = createMode();
  const next = (): ModeName => (mode() === "dark" ? "light" : "dark");
  const name = () => (next() === "dark" ? say("Switch to dark mode") : say("Switch to light mode"));
  return (
    <Tooltip content={name()}>
      <button type="button" class="interspan-mode-switch" data-mode={mode()} aria-label={name()} onClick={() => chooseMode(next())}>
        <span class="interspan-mode-switch-glyph" aria-hidden="true" />
      </button>
    </Tooltip>
  );
}

const readMono = (): MonoName => (document.documentElement.dataset.mono === "roboto" ? "roboto" : "respan");

/** The mono typeface the page is set in, read from <html>. Undefined until the page runs in a browser. */
export function createMono(): Accessor<MonoName | undefined> {
  return watchRoot("data-mono", readMono);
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
  const current = createMono();
  return (
    <span class="interspan-mono-switch" role="group" aria-label={say("Mono typeface")} data-ready={current() ? "" : undefined}>
      <For each={Object.keys(mono) as MonoName[]}>
        {(name) => (
          <button type="button" aria-pressed={current() === name} onClick={() => chooseMono(name)}>
            {mono[name].name}
          </button>
        )}
      </For>
    </span>
  );
}
