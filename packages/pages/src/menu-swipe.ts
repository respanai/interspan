// A finger drawn across the page brings the menu in from its side, and back out. On a detail it goes back. For every framework.
import { goBack, rememberPages, wayBackFrom, type WayBack } from "./swipe-back";
import { zoomAt } from "./zoom";

/** How far a finger travels before it counts as a swipe. */
const SLOP = 10;
/** A finger that rested this long is at something else: a menu by long press, a selection. */
const RESTED = 400;
/** The share of its width the menu is drawn for letting go to take it the rest of the way, and the speed (px per ms) that does it sooner. */
const SHARE = 0.35;
const FLICK = 0.4;
/** What a finger draws on sideways itself. A row that stands open is closed first, and one that swipes
 * both ways (data-swipes="both") keeps both. */
const OWN = "input[type='range'], [role='slider'], [role='application'], [data-swiped], [data-swipes='both']";
/** What lies over the page. The menu never comes in under it. */
const OVER = "dialog, [popover], [role='dialog']";
/** A sheet from the window's foot holds every drag, and takes only those down (long-press.ts). */
const FOOT = ".interspan-inspector-sheet[data-foot]";

/** The page you are on is in view when the menu opens. */
export function showCurrent(sheet: HTMLElement) {
  const here = Array.from(sheet.querySelectorAll<HTMLElement>('[aria-current="page"]')).pop();
  if (here && here.getBoundingClientRect().bottom > sheet.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(sheet).scrollPaddingBottom) || 0)) sheet.scrollTop = here.offsetTop - sheet.clientHeight / 2;
}

/** Whether something between the finger and the page takes the drag: it scrolls that way still, or keeps every drag. */
function isTaken(from: Element, page: Element, across: number) {
  for (let el: Element | null = from; el && el !== page; el = el.parentElement) {
    const room = el.scrollWidth - el.clientWidth;
    if (room > 0 && (el instanceof HTMLInputElement || /auto|scroll/.test(getComputedStyle(el).overflowX))) {
      const before = getComputedStyle(el).direction === "rtl" ? room + el.scrollLeft : el.scrollLeft;
      if (across > 0 ? before > 0 : before < room - 1) return true;
    }
    if (getComputedStyle(el).touchAction === "none") return true;
  }
  return false;
}

/**
 * Lets a finger draw `sheet`, a page's menu at the start of the window, in from anywhere on the page and out again. `turn` opens or
 * closes it. Call `settle` once it has: until then the menu stands where the finger left it. On a page with a way back (`back` of a
 * Heading) the same drag takes the page away and goes there, and in a panel it closes the panel. Any other drag sideways that nothing
 * takes holds the page still: an open menu and what lies over the page don't move, and a browser that lets the page say so doesn't
 * go back or forward. Nothing happens while `opener`, its button, is out of view.
 */
export function swipeMenu(sheet: HTMLElement, opener: HTMLElement, turn: (open: boolean) => void): { settle: () => void; stop: () => void } {
  const page = sheet.parentElement;
  if (!page?.matches(".interspan-page")) return { settle: () => {}, stop: () => {} };
  let from: { x: number; y: number; at: number; side: number; isOpen: boolean; isOver: boolean; isStill?: boolean; back?: WayBack } | undefined;
  const header = opener.closest(".interspan-header");
  let width = 0;
  let drawn: number | undefined;
  let last = { x: 0, at: 0, speed: 0 };
  const pages = rememberPages(page, () => opener.getClientRects().length > 0);
  /** What takes the page drawn away back to its place, at once. */
  let replace: (() => void) | undefined;
  const settle = () => {
    from = drawn = undefined;
    sheet.removeAttribute("data-drawn");
    header?.removeAttribute("data-menu-drawn");
    sheet.style.removeProperty("--interspan-menu-drawn");
  };
  /** Draws what goes back by so many px, over the page it goes back to. */
  const take = (way: WayBack) => {
    const { moves } = way;
    const uncover = pages.show(way.href, moves);
    page.setAttribute("data-going-back", "");
    moves.setAttribute("data-drawn", "");
    replace = () => {
      replace = undefined;
      uncover();
      page.removeAttribute("data-going-back");
      page.style.removeProperty("--interspan-back-drawn");
      moves.removeAttribute("data-drawn");
      moves.removeAttribute("data-let-go");
    };
  };
  /** Let go: the rest of the way, or back to its place. */
  const leave = (way: WayBack, goes: boolean, side: number) => {
    const { moves } = way;
    moves.setAttribute("data-let-go", "");
    page.style.setProperty("--interspan-back-drawn", goes ? `${100 * side}%` : "0px");
    const put = replace;
    const end = () => {
      clearTimeout(late);
      moves.removeEventListener("transitionend", ended);
      if (!goes) put?.();
      else goBack(way, page, () => put?.());
    };
    const ended = (e: TransitionEvent) => { if (e.target === moves && e.propertyName === "translate") end(); };
    moves.addEventListener("transitionend", ended);
    const late = setTimeout(end, 400);
  };
  const start = (e: TouchEvent) => {
    // The page before is still on its way.
    if (replace && !from) return;
    if (from && drawn !== undefined) {
      if (from.back) replace?.();
      settle();
    }
    from = undefined;
    const touch = e.touches[0];
    if (e.touches.length !== 1 || !touch || !(e.target instanceof Element) || e.target.closest(OWN) || !opener.getClientRects().length) return;
    const isOpen = sheet.hasAttribute("data-open");
    const isOver = !isOpen && (!!e.target.closest(OVER) || document.documentElement.hasAttribute("data-interspan-hold"));
    from = { x: touch.clientX, y: touch.clientY, at: e.timeStamp, side: getComputedStyle(page).direction === "rtl" ? -1 : 1, isOpen, isOver };
    last = { x: touch.clientX, at: e.timeStamp, speed: 0 };
  };
  const move = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (!from || !touch) return;
    if (from.isStill) return void (e.cancelable && e.preventDefault());
    const by = (touch.clientX - from.x) * from.side;
    if (drawn === undefined) {
      const down = Math.abs(touch.clientY - from.y);
      if (Math.abs(by) < SLOP && down < SLOP) return;
      if (Math.abs(by) < down * 1.5 || e.timeStamp - from.at > RESTED || (e.defaultPrevented && !(e.target as Element).closest(FOOT)) || !e.cancelable || isTaken(e.target as Element, page, by * from.side)) {
        from = undefined;
        return;
      }
      from.back = !from.isOpen && by > 0 ? wayBackFrom(e.target as Element, page) : undefined;
      if (from.back) {
        take(from.back);
        width = from.back.moves.offsetWidth;
      } else if (from.isOver || from.isOpen === by > 0) {
        from.isStill = true;
        return e.preventDefault();
      } else {
        sheet.setAttribute("data-drawn", "");
        header?.setAttribute("data-menu-drawn", "");
        if (!from.isOpen) showCurrent(sheet);
        width = sheet.offsetWidth;
      }
    }
    e.preventDefault();
    const gone = Math.max(1, e.timeStamp - last.at);
    last = { x: touch.clientX, at: e.timeStamp, speed: ((touch.clientX - last.x) * from.side) / gone };
    if (from.back) {
      drawn = Math.max(0, by / zoomAt(from.back.moves));
      page.style.setProperty("--interspan-back-drawn", `${drawn * from.side}px`);
      return;
    }
    drawn = Math.min(0, Math.max(-width, (from.isOpen ? 0 : -width) + by / zoomAt(sheet)));
    sheet.style.setProperty("--interspan-menu-drawn", `${drawn * from.side}px`);
  };
  const end = (e: TouchEvent) => {
    if (!from || drawn === undefined) return void (from = undefined);
    const { isOpen, back, side } = from;
    const speed = e.timeStamp - last.at > 100 ? 0 : last.speed;
    if (back) {
      const goes = e.type !== "touchcancel" && (Math.abs(speed) > FLICK ? speed > 0 : drawn / width > SHARE);
      from = drawn = undefined;
      return leave(back, goes, side);
    }
    const share = (width + drawn) / width;
    const opens = e.type === "touchcancel" ? isOpen : Math.abs(speed) > FLICK ? speed > 0 : isOpen ? share > 1 - SHARE : share > SHARE;
    // Turned, its owner says when the page has followed. Left as it was, it goes back at once.
    from = undefined;
    if (opens !== isOpen) turn(opens);
    else settle();
  };
  page.addEventListener("touchstart", start, { passive: true });
  page.addEventListener("touchmove", move, { passive: false });
  page.addEventListener("touchend", end);
  page.addEventListener("touchcancel", end);
  return {
    settle,
    stop: () => {
      settle();
      replace?.();
      pages.stop();
      page.removeEventListener("touchstart", start);
      page.removeEventListener("touchmove", move);
      page.removeEventListener("touchend", end);
      page.removeEventListener("touchcancel", end);
    },
  };
}
