import { createEffect, createSignal, onCleanup, type Accessor } from "solid-js";
import { sidesAt, zoomAt } from "./zoom";

type Side = "top" | "topStart" | "bottom";

/**
 * Places a fixed popover beside what it belongs to while it is open, and again on scroll, resize and when it changes size.
 * top: above, or below when there is no room; topStart: the same from its start edge. bottom: under it from its start edge, or above when there is no room,
 * so the line it came from stays readable. `matchWidth` makes it at least as wide as what it belongs to. `alignEnd` lines a
 * bottom popover up with the end edge instead, for a menu opened by an arrow at the end of a control.
 * Returns the ref to put on the floating element, and the element.
 */
export function createPlacement(
  isOpen: Accessor<boolean>,
  target: Accessor<Element | null | undefined>,
  side: Side,
  matchWidth = false,
  alignEnd = false,
  /** Open at a point on the target, from its top left corner, rather than along its edge: where a right click landed. */
  point?: { x: number; y: number },
) {
  const [floating, setFloating] = createSignal<HTMLDivElement>();
  createEffect(() => {
    const f = floating();
    const t = target();
    if (!isOpen() || !t || !f) return;
    // A popover sits in the top layer, so it shows above an open modal dialog as well as the page.
    if (typeof f.showPopover === "function" && !f.matches(":popover-open")) f.showPopover();
    const place = () => {
      // Everything is worked out in the popover's own pixels. A page in CSS zoom measures in screen pixels, so lengths are
      // divided by its zoom. A page pinched in shows only part of the window, so it is kept inside the part that shows.
      const zoom = zoomAt(f);
      const view = window.visualViewport;
      const sides = sidesAt(t);
      const x0 = sides.left / zoom;
      const y0 = (view?.offsetTop ?? 0) / zoom;
      const viewWidth = (sides.right - sides.left) / zoom;
      const viewHeight = (view?.height ?? window.innerHeight) / zoom;
      // The gap comes from the stylesheet, resolved to pixels: a token is a formula, never a number to parse.
      const gap = parseFloat(getComputedStyle(f).scrollMarginTop) || 0;
      const edge = t.getBoundingClientRect();
      const box = point ? new DOMRect(edge.left + point.x, edge.top + point.y) : edge;
      const r = {
        left: box.left / zoom - x0,
        right: box.right / zoom - x0,
        top: box.top / zoom - y0,
        bottom: box.bottom / zoom - y0,
        width: box.width / zoom,
      };
      // CSS viewport units still describe the layout viewport when pinching or typing.
      // Constrain the surface before measuring it. A trigger wider than the usable
      // viewport must never force its menu past the edge.
      const width = Math.max(0, Math.floor(viewWidth - gap * 2));
      f.style.setProperty("--interspan-float-width", `${width}px`);
      f.style.setProperty("--interspan-float-height", `${Math.max(0, Math.floor(viewHeight - gap * 2))}px`);
      if (matchWidth) f.style.minWidth = `${Math.min(width, Math.round(r.width))}px`;
      const clamp = (v: number, size: number, room: number) => Math.max(gap, Math.min(v, room - size - gap));
      const height = f.offsetHeight;
      const above = r.top - gap - height;
      const below = r.bottom + gap;
      const fitsAbove = above >= gap;
      const fitsBelow = below + height + gap <= viewHeight;
      // Its side when it fits there, else the other side, else the side with more room; then kept inside the window.
      const roomier = viewHeight - r.bottom > r.top ? below : above;
      const preferred = side === "bottom" ? (fitsBelow ? below : fitsAbove ? above : roomier) : fitsAbove ? above : fitsBelow ? below : roomier;
      const top = Math.max(gap, Math.min(preferred, viewHeight - height - gap));
      // What opens from the end of a table's row ends where the row does, so it never hangs past the table.
      const isAtEnd = alignEnd || (!point && t.matches(".interspan-table td:last-child:not(:first-child) > :last-child"));
      const isRtl = getComputedStyle(t).direction === "rtl";
      // One that would run past the page's column ends where its button does instead, so it stays over the work it came from.
      const column = side === "bottom" && !point ? t.closest(".interspan-page-main")?.getBoundingClientRect() : undefined;
      const isPast = column !== undefined && (isRtl ? edge.right / zoom - f.offsetWidth < column.left / zoom - 1 : edge.left / zoom + f.offsetWidth > column.right / zoom + 1);
      const fromRight = (isAtEnd || isPast) !== isRtl;
      const left =
        side === "top"
          ? clamp(r.left + r.width / 2 - f.offsetWidth / 2, f.offsetWidth, viewWidth)
          : clamp(fromRight ? r.right - f.offsetWidth : r.left, f.offsetWidth, viewWidth);
      f.style.left = `${Math.round(left + x0)}px`;
      f.style.top = `${Math.round(top + y0)}px`;
    };
    place();
    // Its content can change size after it opens (an image loads, the words change, a search narrows a list), so it is placed again.
    const observer = new ResizeObserver(place);
    observer.observe(f);
    // So can what it belongs to: a picked filter grows, and may move to the next line.
    observer.observe(t);
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    f.addEventListener("touchmove", holdDrag, { passive: false });
    window.visualViewport?.addEventListener("scroll", place);
    window.visualViewport?.addEventListener("resize", place);
    onCleanup(() => {
      observer.disconnect();
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
      f.removeEventListener("touchmove", holdDrag);
      window.visualViewport?.removeEventListener("scroll", place);
      window.visualViewport?.removeEventListener("resize", place);
    });
  });
  return [floating, setFloating] as const;
}

/**
 * Keeps a finger's drag on something that floats from scrolling the page behind it. A box in it that scrolls takes the drag,
 * and holds it at its ends in CSS. Anywhere else (a search line, a list that fits) there is nothing to scroll, and Safari
 * hands the drag to the page whatever overscroll-behavior says, so it is stopped here.
 */
function holdDrag(e: TouchEvent) {
  // Two fingers zoom, and a drag that already scrolls cannot be stopped.
  if (e.touches.length > 1 || !e.cancelable) return;
  const floating = e.currentTarget;
  for (let el = e.target instanceof Element ? e.target : null; el; el = el === floating ? null : el.parentElement) {
    if (el.matches('input[type="range"]')) return;
    const { overflowX, overflowY } = getComputedStyle(el);
    if (/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight) return;
    if (/auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth) return;
  }
  e.preventDefault();
}

/** Where a floating thing goes and which mode it takes: it leaves the page's flow, so it takes the mode of where it was anchored,
 * and inside an open modal dialog everything outside is inert, so it goes into the dialog.
 * Opened from inside a Popover it goes into that, so a press on it is not a press outside the Popover. */
export function floatingHost(anchor: Element | null | undefined, isOpen: boolean) {
  const mode = anchor?.closest<HTMLElement>("[data-mode]")?.dataset.mode;
  const container = isOpen && typeof document !== "undefined" ? (anchor?.closest<HTMLElement>("dialog[open], .interspan-popover") ?? document.body) : null;
  return { mode, container };
}
