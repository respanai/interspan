// Which rows of a long Picker are drawn. A list of thousands opens as quickly as one of fifty: the rows around the one in
// focus are drawn, and more as the list is scrolled toward them. A list short enough is drawn whole.

/** Rows drawn on each side of the one in focus, and added at an end the list is scrolled to. */
const STEP = 50;
/** How near an end of what is drawn, in pixels, asks for more. */
const NEAR = 400;

/** The rows drawn, `to` left out. */
export type Drawn = { from: number; to: number };
export const NONE_DRAWN: Drawn = { from: 0, to: 0 };

/** What to draw of `count` rows with `at` in focus (below 0 for none), given what is drawn now. The same object when that is right. */
export function drawnAround(now: Drawn, at: number, count: number): Drawn {
  const next = around(now, at, count);
  return next.from === now.from && next.to === now.to ? now : next;
}
function around(now: Drawn, at: number, count: number): Drawn {
  if (count <= STEP * 2) return { from: 0, to: count };
  const focus = Math.min(Math.max(0, at), count - 1);
  // The list may have grown under what was drawn of a shorter one.
  const to = Math.min(Math.max(now.to, now.from + STEP), count);
  if (now.to > now.from && focus >= now.from && focus < to) return { from: now.from, to };
  // A step past an end adds rows there. A jump, or a new search, starts over around the row.
  const above = Math.max(0, focus - STEP);
  const below = Math.min(count, focus + STEP);
  if (focus < now.from && focus >= now.from - STEP) return { from: above, to };
  if (focus >= to && now.to > now.from && focus < to + STEP) return { from: now.from, to: below };
  return { from: above, to: below };
}

/** What to draw once the list has been scrolled. The same object when nothing is missing. */
export function drawnOnScroll(now: Drawn, list: HTMLElement, count: number): Drawn {
  const from = list.scrollTop < NEAR ? Math.max(0, now.from - STEP) : now.from;
  const to = list.scrollHeight - list.clientHeight - list.scrollTop < NEAR ? Math.min(count, now.to + STEP) : now.to;
  return from === now.from && to === now.to ? now : { from, to };
}

/** Keeps the rows in view where they are when rows are added above them: call it each time rows are drawn. */
export function placeKeeper() {
  let first = -1;
  let top = 0;
  return (list: HTMLElement, from: number) => {
    const rowOf = (index: number) => list.querySelector<HTMLElement>(`[data-index="${index}"]`);
    const before = from < first ? rowOf(first) : null;
    if (before) list.scrollTop += before.offsetTop - top;
    first = from;
    top = rowOf(from)?.offsetTop ?? 0;
  };
}

/** The row that takes the most room, which holds the list's width while others come and go. Counted, not measured. */
export function widest<Row extends { label: string; note?: string; count?: number }>(rows: readonly Row[]): Row | undefined {
  const size = (row: Row) => Math.max(row.label.length, row.note?.length ?? 0) + (row.count === undefined ? 0 : 5);
  let most: Row | undefined;
  for (const row of rows) if (!most || size(row) > size(most)) most = row;
  return most;
}
