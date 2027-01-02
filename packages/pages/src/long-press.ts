// A finger that rests on a message or a row opens what can be done with it, in a sheet from the window's foot. For every framework.

/** Where a finger stands in for a pointer: nothing shows on hover, and a mark to press would be one on every line. */
export const isTouch = () => matchMedia("(hover: none), (pointer: coarse)").matches;
/** What a menu's button belongs to. */
const AREA = ".interspan-message-run-item, .interspan-nav-name, .interspan-nav li, .interspan-rows li";
/** Those that open one. The page's own answers to a resting finger are off in them (menu.css). */
const areas = new WeakSet<Element>();

/** How long a finger rests before it counts as a right click. */
export const LONG_PRESS = 500;
/** How far a resting finger may slip. */
const SLIP = 10;
/** How far down a sheet is dragged before letting go closes it. */
const AWAY = 64;
/** What keeps a resting finger for itself: the browser selects words and moves the caret there. */
const WRITTEN_IN = "input, textarea, select, [contenteditable]";

/** The press that is under way ends here: the click the browser makes of it reaches nothing. */
export function spendClick() {
  const spend = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    stop();
  };
  // The click comes right after the finger leaves. Later ones are their own.
  const end = () => void setTimeout(stop, 300);
  const stop = () => {
    removeEventListener("click", spend, true);
    removeEventListener("pointermove", hold, true);
    removeEventListener("mousedown", hold, true);
    removeEventListener("pointerdown", stop, true);
    removeEventListener("pointerup", end, true);
    removeEventListener("pointercancel", end, true);
  };
  // Nor does it drag what it rested on, or take focus from what opened under the finger.
  const hold = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  addEventListener("click", spend, true);
  addEventListener("pointermove", hold, true);
  addEventListener("mousedown", hold, true);
  addEventListener("pointerdown", stop, true);
  addEventListener("pointerup", end, true);
  addEventListener("pointercancel", end, true);
}

/** Runs `open` when one finger rests on what `button` belongs to. A drag, a second finger or a short tap stays what it is. */
export function onLongPress(button: HTMLElement, open: () => void): () => void {
  const area = button.closest<HTMLElement>(AREA);
  if (!area) return () => {};
  areas.add(area);
  area.toggleAttribute("data-long-press-area", true);
  // A row can hold rows: the nearest answers.
  const isMine = (e: Event) => {
    let el = e.target as Element | null;
    if (el?.closest(WRITTEN_IN)) return false;
    while (el && !areas.has(el)) el = el.parentElement;
    return el === area && !button.matches(":disabled");
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let from: { x: number; y: number } | undefined;
  let isFinger = false;
  const leave = () => {
    clearTimeout(timer);
    from = undefined;
  };
  const fire = () => {
    leave();
    spendClick();
    open();
  };
  const down = (e: PointerEvent) => {
    leave();
    isFinger = e.pointerType === "touch";
    if (!isFinger || !e.isPrimary || !isMine(e)) return;
    from = { x: e.clientX, y: e.clientY };
    timer = setTimeout(fire, LONG_PRESS);
  };
  const move = (e: PointerEvent) => {
    if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > SLIP) leave();
  };
  // Android makes a right click of the same press, before or after the timer.
  const menu = (e: MouseEvent) => {
    if ((e as PointerEvent).pointerType !== "touch" || !isMine(e)) return;
    e.preventDefault();
    e.stopPropagation();
    if (from) fire();
  };
  // A resting finger also lifts a link or a picture, to be dropped elsewhere.
  const lift = (e: DragEvent) => isFinger && e.preventDefault();
  area.addEventListener("dragstart", lift);
  area.addEventListener("pointerdown", down);
  area.addEventListener("pointermove", move);
  area.addEventListener("pointerup", leave);
  area.addEventListener("pointercancel", leave);
  area.addEventListener("contextmenu", menu);
  return () => {
    leave();
    areas.delete(area);
    area.removeAttribute("data-long-press-area");
    area.removeEventListener("dragstart", lift);
    area.removeEventListener("pointerdown", down);
    area.removeEventListener("pointermove", move);
    area.removeEventListener("pointerup", leave);
    area.removeEventListener("pointercancel", leave);
    area.removeEventListener("contextmenu", menu);
  };
}

/** Shows `sheet` over the page and lets a finger drag it down and away. */
export function raiseSheet(sheet: HTMLElement, close: () => void): () => void {
  if (typeof sheet.showPopover === "function" && !sheet.matches(":popover-open")) sheet.showPopover();
  return dragSheet(sheet, ".interspan-picker-list", close);
}

/** Lets a finger drag a sheet at the window's foot down and away. What `scrolls` in it scrolls first, and the page behind never moves. */
export function dragSheet(sheet: HTMLElement, scrolls: string, close: () => void): () => void {
  let from: number | undefined;
  let by = 0;
  const list = () => sheet.querySelector(scrolls);
  const start = (e: TouchEvent) => {
    from = e.touches.length === 1 && !list()?.scrollTop ? e.touches[0]?.clientY : undefined;
    by = 0;
  };
  const move = (e: TouchEvent) => {
    const el = list();
    const y = e.touches[0]?.clientY;
    if (from !== undefined && y !== undefined && (by > 0 || y > from) && e.cancelable) {
      by = Math.max(0, y - from);
      sheet.style.translate = `0 ${by}px`;
    } else if (el && el.scrollHeight > el.clientHeight) {
      // The list took the drag and keeps it.
      from = undefined;
      return;
    }
    if (e.cancelable) e.preventDefault();
  };
  const end = () => {
    if (by > AWAY) {
      spendClick();
      close();
    } else sheet.style.translate = "";
  };
  sheet.addEventListener("touchstart", start, { passive: true });
  sheet.addEventListener("touchmove", move, { passive: false });
  sheet.addEventListener("touchend", end);
  sheet.addEventListener("touchcancel", end);
  return () => {
    sheet.removeEventListener("touchstart", start);
    sheet.removeEventListener("touchmove", move);
    sheet.removeEventListener("touchend", end);
    sheet.removeEventListener("touchcancel", end);
  };
}
