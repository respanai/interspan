import type { ModeName } from "./tokens";

// Kept out of the client files on purpose: a server layout reads the script as a plain string. Through a client file it
// arrives late, in the middle of <head>, and React can give up on the page it was hydrating.
export const MODE_KEY = "interspan-mode";
export const MONO_KEY = "interspan-mono";
export const THEME_KEY = "interspan-theme";
export const SYSTEM_DARK = "(prefers-color-scheme: dark)";

/** The script for <head> when a site opens in a mode of its own until the reader picks one:
 * `createModeScript({ start: "light" })` shows light to a first visit and to anyone who never chose. Every pick (light,
 * dark or System) is remembered, so System once chosen follows the device from then on. */
export function createModeScript(options: { start: "system" | ModeName }): string {
  const start = options.start;
  return `var d=document.documentElement.dataset;addEventListener("pointerdown",function(){d.input="pointer"},true);addEventListener("keydown",function(e){if(/^(Tab|Arrow|Home$|End$|Page)/.test(e.key))d.input="keyboard"},true);try{var q=matchMedia("${SYSTEM_DARK}");var r=function(h){var c=localStorage.getItem("${MODE_KEY}");c=c==="light"||c==="dark"||c==="system"?c:"${start}";var n=c==="system"?(q.matches?"dark":"light"):c;if(h&&d.mode!==n){d.switching="";requestAnimationFrame(function(){requestAnimationFrame(function(){delete d.switching})})}d.modeChoice=c;d.mode=n;var m=localStorage.getItem("${MONO_KEY}");if(m)d.mono=m;var t=localStorage.getItem("${THEME_KEY}");if(t)d.theme=t;else delete d.theme};r();q.addEventListener("change",function(e){if(d.modeChoice==="system")d.mode=e.matches?"dark":"light"});addEventListener("storage",function(e){if(e.key===null||e.key==="${MODE_KEY}"||e.key==="${MONO_KEY}"||e.key==="${THEME_KEY}")r(1)});addEventListener("pageshow",function(e){if(e.persisted)r(1)})}catch(e){}`;
}

/** Runs in <head>, before the first paint: the mode chosen last time, else the system's, which it keeps following while the
 * choice is system (the device turning dark at sunset turns the page with it). Then the mono and the theme chosen last time. It also
 * notes on <html> whether a pointer or the keyboard last moved focus, so a click never leaves a focus ring. A choice made in
 * another tab, or in another app on the same domain, reaches this one at once, and so does one made while this page sat in
 * the back/forward cache. */
export const modeScript = createModeScript({ start: "system" });
