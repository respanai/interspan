// The toasts on screen, kept outside any component so a toast can be raised from anywhere: a handler, a fetch wrapper, a
// file with no component in it. One file for every framework; Toaster draws what is here.

import { advise, isBuilding } from "./advice";
import { duration } from "./tokens";

/** note says something happened. success and error say how it ended. warning says it ended with something to know. loading
 * says it is running, and is given another tone by its id once it ends. */
export type ToastTone = "note" | "success" | "warning" | "error" | "loading";

export type ToastOptions = {
  /** What happened, in a few words: "Export ready". */
  title: string;
  tone?: ToastTone;
  /** One line under it: the reason, or what to do. */
  description?: string;
  /** One thing to do about it: Undo, Retry, Reload, or Cancel while it loads. Pressing it closes the toast, unless it is loading. */
  action?: { name: string; onSelect: () => void };
  /** The id of a toast to change in place, as `toast` returned it. A toast with that id that has closed is shown again. */
  id?: string;
  /** Milliseconds until it closes, or false to stay until closed. Left out: 5 seconds, 10 with an action (20 for a reader on the keyboard), and an error or
   * loading stays. The clock stops while the toasts are pointed at or hold focus, and while the tab is hidden. */
  closeAfter?: number | false;
};

export type ToastEntry = Omit<ToastOptions, "id" | "tone"> & { id: string; tone: ToastTone; isLeaving: boolean };

/** How many show at once. An older one waits its turn, its clock stopped. */
export const TOAST_LIMIT = 3;
const READ = 5000;
const READ_AND_ACT = 10000;
/** From the keyboard a toast has to be reached first, so it waits twice as long. */
const REACH_AND_ACT = 20000;

/** Whether the reader last moved with the keys (the mode script notes it on the page). */
const isKeying = () => typeof document !== "undefined" && document.documentElement.dataset.input === "keyboard";

type Clock = { left: number; since: number; timer?: ReturnType<typeof setTimeout> };

let entries: readonly ToastEntry[] = [];
let count = 0;
let isPaused = false;
const clocks = new Map<string, Clock>();
// Closed by hand while still loading: its progress no longer shows, its end does.
const hushed = new Set<string>();
const listeners = new Set<() => void>();

const NONE: readonly ToastEntry[] = [];
export const readToasts = () => entries;
export const readNoToasts = () => NONE;
export function watchToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The ones on screen: the newest few, oldest first. */
export const shownToasts = (all: readonly ToastEntry[]) => {
  const staying = all.filter((t) => !t.isLeaving).slice(-TOAST_LIMIT);
  return all.filter((t) => t.isLeaving || staying.includes(t));
};

function set(next: readonly ToastEntry[]) {
  entries = next;
  const shown = new Set(shownToasts(next).map((t) => t.id));
  for (const [id, clock] of clocks) {
    const isRunning = clock.timer !== undefined;
    const shouldRun = !isPaused && shown.has(id) && listeners.size > 0;
    if (shouldRun && !isRunning) {
      clock.since = Date.now();
      clock.timer = setTimeout(() => closeToast(id), clock.left);
    } else if (!shouldRun && isRunning) {
      clearTimeout(clock.timer);
      clock.timer = undefined;
      clock.left = Math.max(1000, clock.left - (Date.now() - clock.since));
    }
  }
  for (const listener of listeners) listener();
}

/** Stops or starts every clock: a reader pointing at the toasts, or in another tab, has not read them yet. */
export function pauseToasts(paused: boolean) {
  if (isPaused === paused) return;
  isPaused = paused;
  set(entries);
}
/** Starts the clocks of toasts raised before there was anywhere to show them. */
export const startToasts = () => set(entries);

/** Closes it: it fades, then it is forgotten. */
export function closeToast(id: string) {
  const clock = clocks.get(id);
  if (clock) clearTimeout(clock.timer);
  clocks.delete(id);
  if (entries.some((t) => t.id === id && !t.isLeaving)) set(entries.map((t) => (t.id === id ? { ...t, isLeaving: true } : t)));
  setTimeout(() => {
    if (entries.some((t) => t.id === id && t.isLeaving)) set(entries.filter((t) => t.id !== id));
  }, duration.leave.value);
}
/** Closed by the reader. */
export function dismissToast(id: string) {
  if (entries.some((t) => t.id === id && t.tone === "loading")) hushed.add(id);
  closeToast(id);
}

let isReminded = false;
/** A toast with nowhere to show waits, and says nothing. Where the page still has no Toaster a moment later, whoever builds it is told, once. */
function remind() {
  if (isReminded || !isBuilding()) return;
  isReminded = true;
  setTimeout(() => {
    if (listeners.size === 0) advise("a toast was raised, and the page has no <Toaster />, so nobody sees it.");
  }, 1000);
}

function show(options: ToastOptions): string {
  const { id = `toast-${++count}`, tone = "note", ...rest } = options;
  if (hushed.has(id)) {
    if (tone === "loading") return id;
    hushed.delete(id);
  }
  const entry: ToastEntry = { ...rest, id, tone, isLeaving: false };
  const old = clocks.get(id);
  if (old) clearTimeout(old.timer);
  clocks.delete(id);
  const closeAfter = options.closeAfter ?? (tone === "error" || tone === "loading" ? false : options.action ? (isKeying() ? REACH_AND_ACT : READ_AND_ACT) : READ);
  if (listeners.size === 0) remind();
  if (closeAfter !== false) clocks.set(id, { left: closeAfter, since: 0 });
  set(entries.some((t) => t.id === id) ? entries.map((t) => (t.id === id ? entry : t)) : [...entries, entry]);
  return id;
}

/**
 * Says what happened to something the reader started and is no longer looking at, such as an export or a save from a row.
 * Call it from anywhere; Toaster shows it. Returns its id: give that back to change the toast in place.
 *
 *   const id = toast({ tone: "loading", title: "Preparing export…" });
 *   toast({ id, tone: "success", title: "Export ready" });
 *
 * An error inside a form or a dialog is said there, and a copy answers on its own button; neither is a toast.
 */
export const toast = Object.assign(show, {
  /** Closes the toast with this id. */
  close: closeToast,
});
