import { say } from "./words";
import { zoomAt } from "./zoom";

/** How narrow and how wide a column can be set. */
const LEAST = 64;
const MOST = 800;
/** One press of an arrow key. */
const STEP = 16;

const within = (width: number) => Math.round(Math.min(MOST, Math.max(LEAST, width)));
const headOf = (handle: HTMLElement) => handle.closest("th") as HTMLElement;
const widthOf = (head: HTMLElement) => head.getBoundingClientRect().width / zoomAt(head);

/** Tells a screen reader how wide the column is, set by hand or by the table, and how narrow and wide it can be made. */
export function tellWidth(handle: HTMLElement) {
  const head = headOf(handle);
  const observer = new ResizeObserver(() => {
    const width = Math.round(widthOf(head));
    handle.setAttribute("aria-valuemin", String(Math.min(LEAST, width)));
    handle.setAttribute("aria-valuemax", String(Math.max(MOST, width)));
    handle.setAttribute("aria-valuenow", String(width));
    handle.setAttribute("aria-valuetext", say("{count} pixels", { count: width }));
  });
  observer.observe(head);
  return () => observer.disconnect();
}

/** Drags a column's edge. The column follows the pointer, and the page is told once, when it is let go. */
export function dragColumn(e: PointerEvent, handle: HTMLElement, onResize: (width: number) => void) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  const head = headOf(handle);
  const from = widthOf(head);
  const zoom = zoomAt(head);
  const way = getComputedStyle(head).direction === "rtl" ? -1 : 1;
  const before = head.style.width;
  let width = from;
  handle.setPointerCapture(e.pointerId);
  handle.setAttribute("data-dragging", "");
  const move = (m: PointerEvent) => {
    width = within(from + (way * (m.clientX - e.clientX)) / zoom);
    head.style.width = `${width}px`;
  };
  const end = (u: PointerEvent) => {
    handle.removeAttribute("data-dragging");
    handle.removeEventListener("pointermove", move);
    handle.removeEventListener("pointerup", end);
    handle.removeEventListener("pointercancel", end);
    if (u.type === "pointercancel" || width === from) head.style.width = before;
    else onResize(width);
  };
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", end);
  handle.addEventListener("pointercancel", end);
}

/** The same from the keyboard: left and right move the edge, Enter gives the column its own width back. */
export function keyColumn(e: KeyboardEvent, handle: HTMLElement, onResize: (width: number | undefined) => void) {
  const head = headOf(handle);
  const way = getComputedStyle(head).direction === "rtl" ? -1 : 1;
  const step = e.key === "ArrowRight" ? STEP * way : e.key === "ArrowLeft" ? -STEP * way : 0;
  if (!step && e.key !== "Enter") return;
  e.preventDefault();
  onResize(step ? within(widthOf(head) + step) : undefined);
}
