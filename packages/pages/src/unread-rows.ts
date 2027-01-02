// Which unread rows of a long list are out of sight, and the way to the nearest. For every framework.
import { zoomAt } from "./zoom";

/** How many unread rows wait over the part of the list in view, and under it. */
export type UnreadAway = { above: number; below: number };
export const NONE_AWAY: UnreadAway = { above: 0, below: 0 };

/** Not the site's main places: theirs is a count of its own, at a place that is known, and would hold the button there for good. */
const ROWS = ":is(a, button):not([data-places] *):has(> .interspan-nav-badge > .interspan-badge[data-tone='unread'])";

/** The box the list scrolls in: itself in a sidebar, the whole menu in a menu. */
const scrollerOf = (list: HTMLElement) => list.closest<HTMLElement>(".interspan-menu") ?? list;

/** The unread rows by where they are, each from the nearest to the farthest. A row counts as seen once its middle is. */
function awayIn(list: HTMLElement) {
  const box = scrollerOf(list);
  const room = box.getBoundingClientRect();
  const style = getComputedStyle(box);
  const top = room.top + (parseFloat(style.scrollPaddingBlockStart) || 0) * zoomAt(box);
  const bottom = room.bottom - (parseFloat(style.scrollPaddingBlockEnd) || 0) * zoomAt(box);
  const above: HTMLElement[] = [];
  const below: HTMLElement[] = [];
  if (!room.height) return { above, below, top, bottom, box };
  for (const row of list.querySelectorAll<HTMLElement>(ROWS)) {
    const { top: start, height } = row.getBoundingClientRect();
    if (!height) continue;
    const middle = start + height / 2;
    if (middle < top) above.unshift(row);
    else if (middle > bottom) below.push(row);
  }
  return { above, below, top, bottom, box };
}

/** Tells how many are out of sight, now and whenever the list scrolls, grows or is marked anew. Returns what stops it. */
export function watchUnread(list: HTMLElement, tell: (away: UnreadAway) => void): () => void {
  const box = scrollerOf(list);
  let told = NONE_AWAY;
  let frame = 0;
  const look = () => {
    frame = 0;
    const { above, below } = awayIn(list);
    if (above.length === told.above && below.length === told.below) return;
    told = { above: above.length, below: below.length };
    tell(told);
  };
  const soon = () => { frame ||= requestAnimationFrame(look); };
  box.addEventListener("scroll", soon, { passive: true });
  const sizes = new ResizeObserver(soon);
  sizes.observe(box);
  const marks = new MutationObserver(soon);
  marks.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "data-tone"] });
  soon();
  return () => {
    cancelAnimationFrame(frame);
    box.removeEventListener("scroll", soon);
    sizes.disconnect();
    marks.disconnect();
  };
}

/** Brings the nearest unread row on that side to the middle of the list. With the keyboard, focus goes to it. */
export function showUnread(list: HTMLElement, where: keyof UnreadAway, isByKey: boolean) {
  const { [where]: [row], top, bottom, box } = awayIn(list);
  if (!row) return;
  const { top: start, height } = row.getBoundingClientRect();
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.scrollBy({ top: (start + height / 2 - (top + bottom) / 2) / zoomAt(box), behavior: isStill ? "auto" : "smooth" });
  if (isByKey) row.focus({ preventScroll: true });
}
