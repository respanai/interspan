import { zoomAt } from "./zoom";

// Holds an app's rows of controls under its header. A row can only stick inside its parent, so each stands under every
// earlier row whose parent holds it too. Places are measured when something changes size; a scroll only reads.

type Held = { row: HTMLElement; top: number; bottom: number };

const rows = new Set<HTMLElement>();
/** What a row wrote its bottom edge on, so what sticks beside it (a table's column names) stands under it. */
const parents = new Set<HTMLElement>();
let held: Held[] = [];
let frame = 0;

const isPhone = () => window.innerWidth < 640;

/** The app's work, when nothing between it and the row scrolls or cuts: there the row would stick to that instead. */
function workOf(row: HTMLElement) {
  const main = row.closest<HTMLElement>('.interspan-page[data-layout="app"] > .interspan-page-body > .interspan-page-main');
  for (let box = row.parentElement; box && box !== main; box = box.parentElement) {
    if (box.matches("dialog, [popover]") || !/^(visible|clip)$/.test(getComputedStyle(box).overflowY)) return null;
  }
  return main;
}

/** The lower edge of what the page already holds: its header and title, and a sticky header of the app's own in the work. */
function edgeOver(row: HTMLElement, main: HTMLElement) {
  const html = document.documentElement;
  let edge = (parseFloat(html.style.getPropertyValue("--interspan-app-scroll-top")) || 0) * zoomAt(html);
  for (let box: HTMLElement = row; box !== main && box.parentElement; box = box.parentElement) {
    for (let before = box.previousElementSibling; before; before = before.previousElementSibling) {
      if (!before.matches("header:not(.interspan-heading)")) continue;
      const style = getComputedStyle(before);
      if (style.position === "sticky") edge = Math.max(edge, (parseFloat(style.top) || 0) * zoomAt(before) + before.getBoundingClientRect().height);
    }
  }
  return edge;
}

/** Gives every row its place, or lets it scroll: outside an app, past a third of the window, and on a phone all but one
 * short row. A row's own height decides, not the room it is held with, so letting go never changes the answer. */
export function placeRows() {
  for (const parent of parents) {
    parent.style.removeProperty("--interspan-app-scroll-top");
    parent.style.removeProperty("--interspan-app-scroll-room");
  }
  parents.clear();
  held = [];
  const heights = new Map<HTMLElement, number>();
  let most = 0;
  const inOrder = [...rows].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  for (const row of inOrder) {
    const main = workOf(row);
    const style = getComputedStyle(row);
    const zoom = zoomAt(row);
    const height = row.getBoundingClientRect().height - (parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)) * zoom;
    const over = held.filter((above) => above.row.parentElement?.contains(row));
    const total = over.reduce((sum, above) => sum + (heights.get(above.row) ?? 0), height);
    const isHeld = main && height > 0 && total <= window.innerHeight / 3 && !(isPhone() && (over.length > 0 || height > 64));
    row.toggleAttribute("data-held", Boolean(isHeld));
    if (!main || !isHeld) continue;
    heights.set(row, height);
    const edge = edgeOver(row, main);
    const top = Math.max(edge, ...over.map((above) => above.bottom));
    const bottom = top + row.getBoundingClientRect().height;
    row.style.setProperty("--interspan-sticky-top", `${top / zoom}px`);
    // A row pushed up by the end of what holds it passes under the rows over it.
    row.style.setProperty("--interspan-sticky-order", `${over.length}`);
    row.parentElement?.style.setProperty("--interspan-app-scroll-top", `${bottom / zoom}px`);
    // Tabs end on their line, so column names under them keep a step from it. Other rows have that room in them.
    if (row.querySelector(".interspan-tabs-list")) row.parentElement?.style.setProperty("--interspan-app-scroll-room", "var(--interspan-space-12)");
    else row.parentElement?.style.removeProperty("--interspan-app-scroll-room");
    if (row.parentElement) parents.add(row.parentElement);
    held.push({ row, top, bottom });
    most = Math.max(most, bottom - edge);
  }
  const html = document.documentElement;
  if (most > 0) html.style.setProperty("--interspan-app-scroll-rows", `${most / zoomAt(html)}px`);
  else html.style.removeProperty("--interspan-app-scroll-rows");
  markRows();
}

/** A table after the row whose column names stand at their place under it. */
function hasNamesUnder(row: HTMLElement) {
  for (let next = row.nextElementSibling; next; next = next.nextElementSibling) {
    const name = next.matches(".interspan-table-frame") && next.querySelector("thead > tr > *");
    if (!name) continue;
    const style = getComputedStyle(name);
    if (style.position === "sticky" && Math.abs(name.getBoundingClientRect().top - parseFloat(style.top) * zoomAt(name)) < 1) return true;
  }
  return false;
}

/** The lowest row standing at its place ends in a line, unless a table's column names, which have one, stand under it. The
 * header and title over it no longer fade what passes. */
function markRows() {
  const stuck = held.filter(({ row, top }) => window.scrollY > 0 && Math.abs(row.getBoundingClientRect().top - top) < 1);
  for (const row of rows) {
    const isLowest = stuck.some((one) => one.row === row) && !stuck.some((below) => below.row !== row
      && row.parentElement?.contains(below.row) && row.compareDocumentPosition(below.row) & Node.DOCUMENT_POSITION_FOLLOWING);
    const hasNames = isLowest && hasNamesUnder(row);
    row.toggleAttribute("data-stuck", isLowest && !hasNames);
    row.toggleAttribute("data-names", hasNames);
  }
  for (const page of document.querySelectorAll('.interspan-page[data-layout="app"]')) {
    if (stuck.some(({ row }) => page.contains(row))) page.setAttribute("data-rows", "stuck");
    else if (held.some(({ row }) => page.contains(row))) page.setAttribute("data-rows", "held");
    else page.removeAttribute("data-rows");
  }
}

function onScroll() {
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    markRows();
  });
}

/** Holds one row until it leaves the page. */
export function holdRow(row: HTMLElement) {
  if (rows.size === 0) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", placeRows);
  }
  rows.add(row);
  const resize = new ResizeObserver(placeRows);
  resize.observe(row);
  // What is over the row grew or went: it may stand at its place now, or no longer.
  const moved = new ResizeObserver(onScroll);
  if (row.parentElement) moved.observe(row.parentElement);
  placeRows();
  return () => {
    resize.disconnect();
    moved.disconnect();
    rows.delete(row);
    if (rows.size === 0) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", placeRows);
      cancelAnimationFrame(frame);
      frame = 0;
    }
    placeRows();
  };
}
