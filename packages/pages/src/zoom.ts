/**
 * How far CSS zoom scales lengths at an element: 1 when nothing is zoomed. getBoundingClientRect and the window measure
 * lengths as they show on screen, while a length written into a style is scaled again by the zoom where it lands. So a
 * measured length is divided by this before it is written back, or a page in `zoom` puts it off by as much.
 */
export function zoomAt(el: Element) {
  const zoom = (el as Element & { currentCSSZoom?: number }).currentCSSZoom;
  return typeof zoom === "number" && zoom > 0 ? zoom : 1;
}

/**
 * The left and right edge of what shows of the window around an element, in screen pixels. A scrollbar with a width of its
 * own takes its lane off: the window's, also while a page kept still or short draws none in it (scrollbar-gutter), and
 * that of a scroller round the element that runs along the window's edge. A page pinched in shows only part of the window.
 */
export function sidesAt(el: Element) {
  const view = window.visualViewport;
  const left = view?.offsetLeft ?? 0;
  let right = left + (view?.width ?? window.innerWidth);
  if (view && view.scale > 1) return { left, right };
  const root = document.documentElement;
  if (getComputedStyle(root).scrollbarGutter === "stable") {
    const lane = window.innerWidth - root.getBoundingClientRect().width;
    // Wider than any scrollbar, it is a page that sets its own width.
    if (lane > 0 && lane <= 20) right = Math.min(right, window.innerWidth - lane);
  }
  for (let box = el.parentElement; box; box = box.parentElement) {
    if (!(box instanceof HTMLElement) || box.offsetWidth - box.clientWidth - 2 * box.clientLeft < 2) continue;
    if (!/auto|scroll/.test(getComputedStyle(box).overflowY)) continue;
    const edge = box.getBoundingClientRect();
    if (edge.right >= window.innerWidth - 1) right = Math.min(right, edge.left + (box.clientLeft + box.clientWidth) * zoomAt(box));
  }
  return { left, right };
}
