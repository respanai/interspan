// A finger that rests on a message or a row opens what can be done with it, in a sheet from the window's foot. For every framework.

/** Where a finger stands in for a pointer: nothing shows on hover, and a mark to press would be one on every line. */
export const isTouch = () => matchMedia("(hover: none), (pointer: coarse)").matches;
/** What a menu's button belongs to. */
const ITEM = ".interspan-message-run-item";
const RUN = ".interspan-message-run";
/** A reaction under a message answers by itself. */
const REACTION = ".interspan-message-reaction";
const AREA = `${REACTION}, .interspan-message-run, .interspan-nav-name, .interspan-nav li, .interspan-rows li`;
/** Those that open one. The page's own answers to a resting finger are off in them (menu.css). */
const areas = new WeakSet<Element>();

/** How long a finger rests before it counts as a right click. */
export const LONG_PRESS = 500;
/** How long it rests before what is under it fills: less is a tap, or the start of a scroll. */
const TOUCH = 80;
/** How far a resting finger may slip. */
const SLIP = 10;
/** Whether a finger that came down at `from` moved on, to scroll or to swipe. */
export const hasSlipped = (from: { x: number; y: number }, e: { clientX: number; clientY: number }) => Math.hypot(e.clientX - from.x, e.clientY - from.y) > SLIP;
/** How far down a sheet is dragged before letting go closes it. */
const AWAY = 64;
/** What keeps a resting finger for itself: the browser selects words and moves the caret there. */
export const WRITTEN_IN = "input, textarea, select, [contenteditable]";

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

/** The message of a run that stands at this height: the whole line is its own, also the space under the picture and beside the words. What
 * is over the first one, the name and the picture, is the first one's. */
export function messageAt(run: Element, y: number): Element | undefined {
  const items = [...run.querySelectorAll(ITEM)].filter((item) => item.closest(RUN) === run);
  return items.findLast((item, at) => at === 0 || item.getBoundingClientRect().top <= y);
}

/** What `el` scrolls in, if not the page. */
export function scrollsIn(el: Element): Element | null {
  let view = el.parentElement;
  while (view && !/auto|scroll/.test(getComputedStyle(view).overflowY)) view = view.parentElement;
  return view === document.body || view === document.documentElement ? null : view;
}

/** How many fill a run's line the same way: the finger that is still down, and the sheet that came up under it. */
const filled = new WeakMap<Element, Record<string, number>>();

/** Fills the line of a message, from edge to edge of what it scrolls in: with `data-pressed` for a finger, `data-hovered` under a pointer. */
export function fillMessage(item: Element, as: "data-pressed" | "data-hovered"): () => void {
  const run = item.closest<HTMLElement>(RUN);
  if (!run) return () => {};
  const view = scrollsIn(run), box = run.getBoundingClientRect(), own = item.getBoundingClientRect();
  const left = view ? view.getBoundingClientRect().left + view.clientLeft : 0, right = left + (view ?? document.documentElement).clientWidth;
  const inset = [messageAt(run, box.top) === item ? 0 : own.top - box.top, box.right - right, box.bottom - own.bottom, left - box.left];
  run.style.setProperty("--interspan-message-filled", inset.map((by) => `${by}px`).join(" "));
  const fills = filled.get(run) ?? {};
  filled.set(run, fills);
  fills[as] = (fills[as] ?? 0) + 1;
  run.toggleAttribute(as, true);
  let isFilled = true;
  return () => {
    if (!isFilled) return;
    isFilled = false;
    fills[as] = (fills[as] ?? 1) - 1;
    if (fills[as]) return;
    run.removeAttribute(as);
    if (!run.matches("[data-pressed], [data-hovered]")) run.style.removeProperty("--interspan-message-filled");
  };
}

/** Fills what a finger came down on as a pointer over it does. Returns what ends it. */
export function fillTouched(el: Element): () => void {
  let unfill: (() => void) | undefined;
  const timer = setTimeout(() => {
    if (el.matches(ITEM)) unfill = fillMessage(el, "data-pressed");
    else {
      el.toggleAttribute("data-touched", true);
      unfill = () => el.removeAttribute("data-touched");
    }
  }, TOUCH);
  return () => {
    clearTimeout(timer);
    unfill?.();
  };
}

/** Runs `open` when one finger rests on what `button` belongs to. A drag, a second finger or a short tap stays what it is. */
export function onLongPress(button: HTMLElement, open: () => void): () => void {
  const area = button.closest<HTMLElement>(AREA);
  if (!area) return () => {};
  const item = area.matches(RUN) ? button.closest(ITEM) : null;
  areas.add(area);
  area.toggleAttribute("data-long-press-area", true);
  // A row can hold rows: the nearest answers.
  const isMine = (e: Event) => {
    let el = e.target as Element | null;
    if (el?.closest(WRITTEN_IN)) return false;
    while (el && !areas.has(el)) el = el.parentElement;
    return el === area && (!item || messageAt(area, (e as MouseEvent).clientY) === item) && !button.matches(":disabled");
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let from: { x: number; y: number } | undefined;
  let isFinger = false;
  let unfill: (() => void) | undefined;
  const stop = () => {
    clearTimeout(timer);
    from = undefined;
  };
  const leave = () => {
    stop();
    unfill?.();
  };
  // Stays filled until the finger lifts: by then the open menu fills it.
  const fire = () => {
    stop();
    spendClick();
    open();
  };
  const down = (e: PointerEvent) => {
    leave();
    isFinger = e.pointerType === "touch";
    if (!isFinger || !e.isPrimary || !isMine(e)) return;
    from = { x: e.clientX, y: e.clientY };
    unfill = fillTouched(item ?? area);
    timer = setTimeout(fire, LONG_PRESS);
  };
  const move = (e: PointerEvent) => {
    if (from && hasSlipped(from, e)) leave();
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
    // A run stays one while another of its messages has a menu.
    if (!item || ![...area.querySelectorAll("[data-long-press]")].some((other) => other !== button)) {
      areas.delete(area);
      area.removeAttribute("data-long-press-area");
    }
    area.removeEventListener("dragstart", lift);
    area.removeEventListener("pointerdown", down);
    area.removeEventListener("pointermove", move);
    area.removeEventListener("pointerup", leave);
    area.removeEventListener("pointercancel", leave);
    area.removeEventListener("contextmenu", menu);
  };
}

/** Shows `sheet` over the page, for what `from` belongs to, and lets a finger drag it down and away. */
export function raiseSheet(sheet: HTMLElement, close: () => void, from?: Element | null): () => void {
  if (typeof sheet.showPopover === "function" && !sheet.matches(":popover-open")) sheet.showPopover();
  const item = from?.closest(ITEM), unfill = item ? fillMessage(item, "data-pressed") : undefined;
  const drop = dragSheet(sheet, ".interspan-picker-list", close);
  return () => {
    unfill?.();
    drop();
  };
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
