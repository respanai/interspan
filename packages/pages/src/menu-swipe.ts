// A finger drawn across the page brings the menu in from its side, and back out. For every framework.
import { zoomAt } from "./zoom";

/** How far a finger travels before it counts as a swipe. */
const SLOP = 10;
/** A finger that rested this long is at something else: a menu by long press, a selection. */
const RESTED = 400;
/** The share of its width the menu is drawn for letting go to take it the rest of the way, and the speed (px per ms) that does it sooner. */
const SHARE = 0.35;
const FLICK = 0.4;
/** What a finger draws on sideways itself, or that lies over the page. A row that stands open is closed first, and one that swipes
 * both ways (data-swipes="both") keeps both. */
const OWN = "input[type='range'], [role='slider'], [role='application'], dialog, [popover], [role='dialog'], [data-swiped], [data-swipes='both']";

/** The page you are on is in view when the menu opens. */
export function showCurrent(sheet: HTMLElement) {
  const here = Array.from(sheet.querySelectorAll<HTMLElement>('[aria-current="page"]')).pop();
  if (here && here.getBoundingClientRect().bottom > sheet.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(sheet).scrollPaddingBottom) || 0)) sheet.scrollTop = here.offsetTop - sheet.clientHeight / 2;
}

/** Whether something between the finger and the page takes the drag: it scrolls that way still, or keeps every drag. */
function isTaken(from: Element, page: Element, side: number) {
  for (let el: Element | null = from; el && el !== page; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth && el.scrollLeft * side > 0 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    if (getComputedStyle(el).touchAction === "none") return true;
  }
  return false;
}

/**
 * Lets a finger draw `sheet`, a page's menu at the start of the window, in from anywhere on the page and out again. `turn` opens or
 * closes it. Call `settle` once it has: until then the menu stands where the finger left it. Nothing happens while `opener`, its
 * button, is out of view.
 */
export function swipeMenu(sheet: HTMLElement, opener: HTMLElement, turn: (open: boolean) => void): { settle: () => void; stop: () => void } {
  const page = sheet.parentElement;
  if (!page?.matches(".interspan-page")) return { settle: () => {}, stop: () => {} };
  let from: { x: number; y: number; at: number; side: number; isOpen: boolean } | undefined;
  const header = opener.closest(".interspan-header");
  let width = 0;
  let drawn: number | undefined;
  let last = { x: 0, at: 0, speed: 0 };
  const settle = () => {
    from = drawn = undefined;
    sheet.removeAttribute("data-drawn");
    header?.removeAttribute("data-menu-drawn");
    sheet.style.removeProperty("--interspan-menu-drawn");
  };
  const start = (e: TouchEvent) => {
    if (from && drawn !== undefined) settle();
    from = undefined;
    const touch = e.touches[0];
    if (e.touches.length !== 1 || !touch || !(e.target instanceof Element) || e.target.closest(OWN) || !opener.getClientRects().length) return;
    const isOpen = sheet.hasAttribute("data-open");
    // Something else lies over the page and holds it still.
    if (!isOpen && document.documentElement.hasAttribute("data-interspan-hold")) return;
    from = { x: touch.clientX, y: touch.clientY, at: e.timeStamp, side: getComputedStyle(page).direction === "rtl" ? -1 : 1, isOpen };
    last = { x: touch.clientX, at: e.timeStamp, speed: 0 };
  };
  const move = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (!from || !touch) return;
    const by = (touch.clientX - from.x) * from.side;
    if (drawn === undefined) {
      const down = Math.abs(touch.clientY - from.y);
      if (Math.abs(by) < SLOP && down < SLOP) return;
      const isMine = from.isOpen ? by < 0 : by > 0;
      if (!isMine || Math.abs(by) < down * 1.5 || e.timeStamp - from.at > RESTED || e.defaultPrevented || !e.cancelable || isTaken(e.target as Element, page, from.isOpen ? -from.side : from.side)) {
        from = undefined;
        return;
      }
      sheet.setAttribute("data-drawn", "");
      header?.setAttribute("data-menu-drawn", "");
      if (!from.isOpen) showCurrent(sheet);
      width = sheet.offsetWidth;
    }
    e.preventDefault();
    const gone = Math.max(1, e.timeStamp - last.at);
    last = { x: touch.clientX, at: e.timeStamp, speed: ((touch.clientX - last.x) * from.side) / gone };
    drawn = Math.min(0, Math.max(-width, (from.isOpen ? 0 : -width) + by / zoomAt(sheet)));
    sheet.style.setProperty("--interspan-menu-drawn", `${drawn * from.side}px`);
  };
  const end = (e: TouchEvent) => {
    if (!from || drawn === undefined) return void (from = undefined);
    const { isOpen } = from;
    const speed = e.timeStamp - last.at > 100 ? 0 : last.speed;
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
      page.removeEventListener("touchstart", start);
      page.removeEventListener("touchmove", move);
      page.removeEventListener("touchend", end);
      page.removeEventListener("touchcancel", end);
    },
  };
}
