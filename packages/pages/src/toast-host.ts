// What the Toaster of every framework does with the page around it.
import { pauseToasts, type ToastEntry, type ToastTone } from "./toast-store";
import { say } from "./words";

let element: HTMLElement | undefined;
/** The one element that holds the toasts, made the first time it is asked for. */
export function toastHost(): HTMLElement {
  if (!element) {
    element = document.createElement("div");
    element.className = "interspan interspan-toaster";
    element.popover = "manual";
  }
  return element;
}

/** The dialog that holds the page now: the one with focus, or the last one opened below another. */
function openDialog(): HTMLElement | null {
  const open = Array.from(document.querySelectorAll<HTMLElement>("dialog:modal"));
  return document.activeElement?.closest<HTMLElement>("dialog:modal") ?? open[open.length - 1] ?? null;
}

/**
 * Keeps the toasts' element above everything while there are any, and reachable: inside the dialog that is open, or on the
 * page. Also F6 to move focus to them and back, Escape to leave them, and clocks that stop while the tab is hidden.
 */
export function keepToastsOnTop(host: HTMLElement) {
  let before: HTMLElement | null = null;
  const place = () => {
    const parent = openDialog() ?? document.body;
    if (host.parentElement !== parent) parent.append(host);
    // What a screen keeps at the window's foot, such as its controls or its prompt, stays in reach below them on a phone.
    const foot = parent === document.body ? document.querySelector(".interspan-app-frame-status")?.getBoundingClientRect() : undefined;
    const stands = foot && foot.height > 0 && foot.top < innerHeight && foot.bottom > innerHeight - foot.height;
    host.style.setProperty("--interspan-toaster-foot", `${stands ? innerHeight - foot.top : 0}px`);
    if (typeof host.showPopover === "function" && !host.matches(":popover-open")) host.showPopover();
  };
  place();
  const observer = new MutationObserver(place);
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });

  const leave = () => {
    const back = before?.isConnected ? before : null;
    before = null;
    if (back) back.focus({ preventScroll: true });
    else (document.activeElement as HTMLElement | null)?.blur();
  };
  const onKey = (e: KeyboardEvent) => {
    const isIn = host.contains(document.activeElement);
    if (e.key === "F6" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (isIn) return leave();
      before = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
      host.querySelector<HTMLElement>(".interspan-toaster-list")?.focus({ preventScroll: true });
    } else if (e.key === "Escape" && isIn) {
      // Only the toasts are left: what is under them stays open.
      e.preventDefault();
      e.stopImmediatePropagation();
      leave();
    }
  };
  // Pressing Close from the keyboard takes the pressed button away: focus moves to what is left, or back.
  const onOut = () =>
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body || !before) return;
      const list = host.querySelector<HTMLElement>(".interspan-toaster-list");
      if (list) list.focus({ preventScroll: true });
      else leave();
    });
  const onVisible = () => pauseToasts(document.hidden);
  document.addEventListener("keydown", onKey, true);
  document.addEventListener("visibilitychange", onVisible);
  host.addEventListener("focusout", onOut);
  return () => {
    observer.disconnect();
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("visibilitychange", onVisible);
    host.removeEventListener("focusout", onOut);
    pauseToasts(false);
    if (before) leave();
    // Left empty in the page, ready to be spoken to: a dialog that goes would take it along.
    document.body.append(host);
  };
}

/** What to read out now: a new toast, or one whose tone changed. An error interrupts; the rest waits its turn. */
export function toastWords(all: readonly ToastEntry[], read: Map<string, ToastTone>, toneWord: (tone: ToastTone) => string | undefined) {
  const words = { polite: "", assertive: "" };
  for (const t of all) {
    if (t.isLeaving || read.get(t.id) === t.tone) continue;
    read.set(t.id, t.tone);
    const line = [toneWord(t.tone) ? `${toneWord(t.tone)}: ${t.title}` : t.title, t.description, t.action && say("Press F6 for {name}", { name: t.action.name })].filter(Boolean).join(". ");
    const urgency = t.tone === "error" ? "assertive" : "polite";
    words[urgency] = words[urgency] ? `${words[urgency]}. ${line}` : line;
  }
  for (const id of read.keys()) if (!all.some((t) => t.id === id)) read.delete(id);
  return words;
}
