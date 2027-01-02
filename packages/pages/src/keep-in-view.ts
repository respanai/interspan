import { zoomAt } from "./zoom";

/**
 * Scrolls a row of links or tabs, never the page, until the open one shows whole, and again when the row or a name in it changes
 * size: a row can be drawn before it is shown, or before its font is there. Once the reader has scrolled the row it is
 * theirs. Returns what stops it.
 */
export function keepInView(row: HTMLElement): () => void {
  let left = row.scrollLeft;
  const show = () => {
    const open = row.querySelector('[aria-current="page"], [aria-selected="true"]');
    if (!open || row.scrollLeft !== left) return;
    const room = row.getBoundingClientRect();
    const box = open.getBoundingClientRect();
    if (box.left < room.left || box.right > room.right) row.scrollLeft += (box.left - room.left - (room.width - box.width) / 2) / zoomAt(row);
    left = row.scrollLeft;
  };
  show();
  const sizes = new ResizeObserver(show);
  for (const one of [row, ...row.children]) sizes.observe(one);
  return () => sizes.disconnect();
}
