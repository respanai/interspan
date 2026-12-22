// Kept out of the client files on purpose: a server layout reads the script as a plain string. Through a client file it
// arrives late, in the middle of <head>, and React can give up on the page it was hydrating.
export const MODE_KEY = "interspan-mode";
export const MONO_KEY = "interspan-mono";
export const SYSTEM_DARK = "(prefers-color-scheme: dark)";

/** Runs in <head>, before the first paint: the mode chosen last time, else the system's, which it keeps following while the
 * choice is system (the device turning dark at sunset turns the page with it). Then the mono chosen last time. It also
 * notes on <html> whether a pointer or the keyboard last moved focus, so a click never leaves a focus ring. */
export const modeScript = `var d=document.documentElement.dataset;addEventListener("pointerdown",function(){d.input="pointer"},true);addEventListener("keydown",function(e){if(/^(Tab|Arrow|Home$|End$|Page)/.test(e.key))d.input="keyboard"},true);try{var q=matchMedia("${SYSTEM_DARK}"),c=localStorage.getItem("${MODE_KEY}");d.modeChoice=c||"system";d.mode=c||(q.matches?"dark":"light");q.addEventListener("change",function(e){if(d.modeChoice==="system")d.mode=e.matches?"dark":"light"});var m=localStorage.getItem("${MONO_KEY}");if(m)d.mono=m}catch(e){}`;
