/**
 * How far CSS zoom scales lengths at an element: 1 when nothing is zoomed. getBoundingClientRect and the window measure
 * lengths as they show on screen, while a length written into a style is scaled again by the zoom where it lands. So a
 * measured length is divided by this before it is written back, or a page in `zoom` puts it off by as much.
 */
export function zoomAt(el: Element) {
  const zoom = (el as Element & { currentCSSZoom?: number }).currentCSSZoom;
  return typeof zoom === "number" && zoom > 0 ? zoom : 1;
}
