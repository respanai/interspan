import { readingKey } from "./tab-stops";
import { say } from "./words";
import { zoomAt } from "./zoom";

// How a SidePanel stands, for every framework: beside the page or over it, how wide, and where its words are read from.

/** How narrow and how wide a reader can set it. */
export const PANEL_LEAST = 360;
export const PANEL_MOST = 720;
/** One press of an arrow key. */
const STEP = 16;

const within = (width: number) => Math.round(Math.min(PANEL_MOST, Math.max(PANEL_LEAST, width)));
/** A width an app remembered, inside what the panel can be. None is the panel's own, an Inspector's. */
export const panelWidth = (width: number | undefined) => (Number.isFinite(width) ? within(width as number) : undefined);

const isRtl = (el: Element) => getComputedStyle(el).direction === "rtl";
const pageOf = (panel: HTMLElement) => panel.closest<HTMLElement>(".interspan-page");
/** The page makes room as wide as the panel, so both read one value. */
export const tellPage = (panel: HTMLElement, width: number | undefined) => pageOf(panel)?.style.setProperty("--interspan-panel-width", width === undefined ? "" : `${width}px`);

/** Tells a screen reader how wide the panel is, also where the window gives it less than was asked. */
export function tellPanelWidth(handle: HTMLElement, panel: HTMLElement) {
  const observer = new ResizeObserver(() => {
    const width = Math.round(panel.getBoundingClientRect().width / zoomAt(panel));
    handle.setAttribute("aria-valuenow", String(width));
    handle.setAttribute("aria-valuetext", say("{count} pixels", { count: width }));
  });
  observer.observe(panel);
  return () => observer.disconnect();
}

/** Drags the panel's edge. The panel and the page follow the pointer, and the app is told once, when it is let go. */
export function dragPanel(e: PointerEvent, handle: HTMLElement, panel: HTMLElement, onResize: (width: number) => void) {
  if (e.button !== 0) return;
  e.preventDefault();
  const zoom = zoomAt(panel);
  const from = panel.getBoundingClientRect().width / zoom;
  const set = pageOf(panel)?.style.getPropertyValue("--interspan-panel-width");
  const way = isRtl(panel) ? 1 : -1;
  let width = from;
  handle.setPointerCapture(e.pointerId);
  handle.setAttribute("data-dragging", "");
  const move = (m: PointerEvent) => {
    width = within(from + (way * (m.clientX - e.clientX)) / zoom);
    tellPage(panel, width);
  };
  const end = (u: PointerEvent) => {
    handle.removeAttribute("data-dragging");
    handle.removeEventListener("pointermove", move);
    handle.removeEventListener("pointerup", end);
    handle.removeEventListener("pointercancel", end);
    if (u.type === "pointercancel" || width === from) pageOf(panel)?.style.setProperty("--interspan-panel-width", set ?? "");
    else onResize(width);
  };
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", end);
  handle.addEventListener("pointercancel", end);
}

/** The same from the keyboard: the arrows move the edge, Home and End to its ends, and Enter gives the panel its own width back. */
export function keyPanel(e: KeyboardEvent, panel: HTMLElement, onResize: (width: number | undefined) => void) {
  const key = readingKey(e);
  const now = within(panel.getBoundingClientRect().width / zoomAt(panel));
  const to = { ArrowLeft: within(now + STEP), ArrowRight: within(now - STEP), Home: PANEL_LEAST, End: PANEL_MOST, Enter: undefined };
  if (!(key in to)) return;
  e.preventDefault();
  onResize(to[key as keyof typeof to]);
}

const PHONE = "(max-width: 639px)";
const isModalOver = (panel: HTMLElement) => [...document.querySelectorAll<HTMLDialogElement>("dialog[open]")].some((dialog) => dialog !== panel && !panel.contains(dialog) && dialog.matches(":modal"));

/** Where typing starts: the field at the panel's foot. A finger's keyboard would cover what the panel says, so there the panel itself takes focus. */
export function focusPanel(panel: HTMLElement) {
  const field = matchMedia("(pointer: coarse)").matches ? null : panel.querySelector<HTMLElement>(".interspan-side-panel-foot :is(textarea, input):not(:disabled, [type=hidden])");
  (field ?? panel).focus({ preventScroll: true });
}

/**
 * Stands an open panel where it can be used, and returns what closes it. On a phone it holds back the page it covers, and
 * over an open dialog or sheet it stands on top and holds that back until one of them closes. Everywhere else the page beside it
 * stays in use. Closed, focus goes back to what opened it. `isNew` is false for a panel open when the page loads, which
 * leaves focus alone, as does one the app opens by itself, such as to bring back what it remembered.
 */
export function standPanel(panel: HTMLDialogElement, isNew: boolean): () => void {
  const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  const phone = matchMedia(PHONE);
  const stand = (isTop: boolean) => {
    if (isTop === panel.open) return;
    const held = panel.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    if (isTop) panel.showModal();
    else panel.close();
    // The browser moves focus to the panel's first button, and as it steps down back to the opener.
    if (held) held.focus({ preventScroll: true });
    else if (isTop) panel.focus({ preventScroll: true });
  };
  stand(phone.matches || isModalOver(panel));
  if (isNew && navigator.userActivation?.isActive !== false) focusPanel(panel);
  const onPhone = () => stand(phone.matches || (panel.open && isModalOver(panel)));
  // What it stood over has closed. Close events don't rise, so they are caught on the way down.
  const onClose = (e: Event) => {
    if (e.target !== panel && panel.open && !phone.matches && !isModalOver(panel)) stand(false);
  };
  phone.addEventListener("change", onPhone);
  document.addEventListener("close", onClose, true);
  return () => {
    phone.removeEventListener("change", onPhone);
    document.removeEventListener("close", onClose, true);
    const hadFocus = panel.contains(document.activeElement) || document.activeElement === document.body;
    if (panel.open) panel.close();
    if (hadFocus && opener?.isConnected) opener.focus({ preventScroll: true });
  };
}

/** Whether a press landed beside the panel, on what it stands over. */
export function isBesidePanel(e: MouseEvent, panel: HTMLDialogElement) {
  const box = panel.getBoundingClientRect();
  return panel.open && e.target === panel && (e.clientX < box.left || e.clientX > box.right);
}

/** How far from the end still counts as reading the newest. */
const NEAR = 24;
/** How long after a send its words may take to show. */
const SENT = 1000;

/**
 * Keeps the newest words in view while the reader is at the end, and leaves them alone once they scroll up. What they send
 * themselves brings them back. `onAway` hears when they leave the end or return to it.
 */
export function followEnd(scroller: HTMLElement, content: HTMLElement, foot: HTMLElement | null, onAway: (isAway: boolean) => void) {
  let isAway = false;
  let sent = -Infinity;
  let height = content.offsetHeight;
  const tell = (next: boolean) => {
    if (next !== isAway) onAway((isAway = next));
  };
  const toEnd = () => {
    scroller.scrollTop = scroller.scrollHeight;
    tell(false);
  };
  const onScroll = () => {
    if (scroller.clientHeight) tell(scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > NEAR);
  };
  const observer = new ResizeObserver(() => {
    if (!scroller.clientHeight) return;
    const isGrown = content.offsetHeight > height;
    height = content.offsetHeight;
    if (!isAway || (isGrown && performance.now() - sent < SENT)) toEnd();
    else onScroll();
  });
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) sent = performance.now();
  };
  const onPress = () => (sent = performance.now());
  toEnd();
  observer.observe(content);
  observer.observe(scroller);
  scroller.addEventListener("scroll", onScroll, { passive: true });
  foot?.addEventListener("keydown", onKey);
  foot?.addEventListener("click", onPress);
  return {
    toEnd,
    stop() {
      observer.disconnect();
      scroller.removeEventListener("scroll", onScroll);
      foot?.removeEventListener("keydown", onKey);
      foot?.removeEventListener("click", onPress);
    },
  };
}
