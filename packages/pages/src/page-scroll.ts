import { placeRows } from "./sticky-row-place";
import { zoomAt } from "./zoom";

// The app title can wrap and its filters can change height. Reserve the space
// the sticky bars actually cover for native Tab, Shift+Tab and anchor scrolling.
export function observeAppScroll(page: HTMLElement) {
  const main = page.querySelector<HTMLElement>(":scope > .interspan-page-body > .interspan-page-main");
  const header = page.querySelector<HTMLElement>(":scope > .interspan-header");
  if (!main || !header) return;
  const html = document.documentElement;
  let heading: HTMLElement | null = null;
  const measure = () => {
    // The phone layout has no sticky inset on the heading.
    const inset = heading && parseFloat(getComputedStyle(heading).top);
    const edge = heading && inset ? inset * zoomAt(heading) + heading.getBoundingClientRect().height : 0;
    // Leave at least half the window for the work, even with several rows of filters.
    const release = edge > window.innerHeight / 2;
    main.toggleAttribute("data-scroll-heading", release);
    const top = Math.max(header.getBoundingClientRect().height, release ? 0 : edge);
    html.style.setProperty("--interspan-app-scroll-top", `${top / zoomAt(html)}px`);
    placeRows();
  };
  const resize = new ResizeObserver(measure);
  resize.observe(header);
  // Switching views can replace the heading without remounting Page.
  const watch = () => {
    const next = main.querySelector<HTMLElement>(':scope > .interspan-heading[data-size="display"]');
    if (heading) resize.unobserve(heading);
    heading = next;
    if (heading) resize.observe(heading);
    measure();
  };
  watch();
  const changes = new MutationObserver(watch);
  changes.observe(main, { childList: true });
  window.addEventListener("resize", measure);
  return () => {
    window.removeEventListener("resize", measure);
    changes.disconnect();
    resize.disconnect();
    main.removeAttribute("data-scroll-heading");
    html.style.removeProperty("--interspan-app-scroll-top");
  };
}
