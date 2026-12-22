// Kept out of the client files on purpose: a server layout reads the script as a plain string. Through a client file it
// arrives late, in the middle of <head>, and React can give up on the page it was hydrating.
export const MODE_KEY = "interspan-mode";
export const MONO_KEY = "interspan-mono";
export const SYSTEM_DARK = "(prefers-color-scheme: dark)";

/** Runs in <head>, before the first paint: the mode chosen last time, else the system's, which it keeps following while the
 * choice is system (the device turning dark at sunset turns the page with it). Then the mono chosen last time. It also
 * notes on <html> whether a pointer or the keyboard last moved focus, so a click never leaves a focus ring. A choice made in
 * another tab, or in another app on the same domain, reaches this one at once, and so does one made while this page sat in
 * the back/forward cache. */
export const modeScript = `var d=document.documentElement.dataset;addEventListener("pointerdown",function(){d.input="pointer"},true);addEventListener("keydown",function(e){if(/^(Tab|Arrow|Home$|End$|Page)/.test(e.key))d.input="keyboard"},true);try{var q=matchMedia("${SYSTEM_DARK}");var r=function(h){var c=localStorage.getItem("${MODE_KEY}");c=c==="light"||c==="dark"?c:"";var n=c||(q.matches?"dark":"light");if(h&&d.mode!==n){d.switching="";requestAnimationFrame(function(){requestAnimationFrame(function(){delete d.switching})})}d.modeChoice=c||"system";d.mode=n;var m=localStorage.getItem("${MONO_KEY}");if(m)d.mono=m};r();q.addEventListener("change",function(e){if(d.modeChoice==="system")d.mode=e.matches?"dark":"light"});addEventListener("storage",function(e){if(e.key===null||e.key==="${MODE_KEY}"||e.key==="${MONO_KEY}")r(1)});addEventListener("pageshow",function(e){if(e.persisted)r(1)})}catch(e){}`;
