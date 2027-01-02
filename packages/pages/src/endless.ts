// A list that scrolls on without an end, in plain functions the React and the Solid build share. Its rows are all as tall, so each has a
// place of its own from the start: nothing is ever put in over the reader, which would stop a phone's fling or make it jump. Only
// the rows near the view are drawn.

export type EndlessRows = {
  /** How many rows there are. */
  size: number;
  /** How many of them are drawn at once. */
  drawn: number;
  /** The row a month or a year starts on. */
  row: (name: string) => number;
  /** The month or year in view, from the row at the top and how many rows are seen. */
  seen: (top: number, rows: number) => string;
};

/** The first row to draw, with as many over the view as under it. */
export const drawnFrom = ({ size, drawn }: EndlessRows, top: number, rows = 1) => Math.max(0, Math.min(size - drawn, Math.round(top + rows / 2 - drawn / 2)));

/** How long a scroll is still before it counts as over: not every browser says when it is. */
const SETTLED = 120;

/**
 * `el` scrolls, and holds one box with the drawn rows in it. CSS gives a row its height, which is measured here, and its place, from its
 * number and `--interspan-endless-row`. What stands in a row before its contents, marked `data-lead`, is left out when it is brought to the top.
 */
export function endless(el: HTMLElement, rows: EndlessRows, start: string, tell: { draw: (first: number) => void; see: (name: string) => void }) {
  let row = 0;
  let lead = 0;
  let shown = start;
  let first = drawnFrom(rows, rows.row(start));
  /** Where the view is, in rows, and the row that was brought to its top while it still is there. */
  let top = 0;
  let resting: number | undefined;
  let isGoing = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const placeOf = (n: number) => n * row + lead;
  const look = () => {
    if (!row) return;
    top = el.scrollTop / row;
    const seen = el.clientHeight / row;
    const spare = (rows.drawn - seen) / 2;
    if (Math.min(top - first, first + rows.drawn - top - seen) < spare / 2) {
      const next = drawnFrom(rows, top, seen);
      if (next !== first) tell.draw((first = next));
    }
    if (isGoing) return;
    if (resting !== undefined && Math.abs(el.scrollTop - placeOf(resting)) > 1) resting = undefined;
    const name = rows.seen(top + 1 / row, seen);
    if (name !== shown) tell.see((shown = name));
  };
  const arrive = () => {
    clearTimeout(timer);
    isGoing = false;
    look();
  };
  const scrolled = () => {
    look();
    if (!isGoing) return;
    clearTimeout(timer);
    timer = setTimeout(arrive, SETTLED);
  };
  const measure = () => {
    const drawn = el.firstElementChild?.firstElementChild;
    const tall = drawn?.getBoundingClientRect().height;
    if (!drawn || !tall) return;
    const was = row;
    row = tall;
    lead = drawn.querySelector<HTMLElement>("[data-lead]")?.offsetHeight ?? 0;
    el.style.setProperty("--interspan-endless-row", `${row}px`);
    // A phone's bars come and go, and a window changes its size: what was in view stays.
    if (!was) resting = rows.row(shown);
    el.scrollTop = resting === undefined ? top * row : placeOf(resting);
    look();
  };
  const go = (name: string) => {
    shown = name;
    resting = rows.row(name);
    if (!row) return;
    const to = placeOf(resting);
    const isFar = Math.abs(to - el.scrollTop) > el.clientHeight * 1.5;
    // A phone lets a fling run on over a scroll of ours, unless there is nothing to scroll for a moment.
    el.style.overflow = "hidden";
    void el.offsetHeight;
    el.style.overflow = "";
    isGoing = !isFar && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: to, behavior: isGoing ? "smooth" : "instant" });
    scrolled();
  };
  // Whoever takes hold of it says where it goes.
  const take = () => isGoing && arrive();
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(el);
  el.addEventListener("scroll", scrolled, { passive: true });
  el.addEventListener("touchstart", take, { passive: true });
  el.addEventListener("wheel", take, { passive: true });
  return {
    /** The page asks for a month or year: nothing moves for the one it was just told of. */
    show: (name: string) => name !== shown && go(name),
    go,
    drop: () => {
      clearTimeout(timer);
      observer.disconnect();
      el.removeEventListener("scroll", scrolled);
      el.removeEventListener("touchstart", take);
      el.removeEventListener("wheel", take);
    },
  };
}
