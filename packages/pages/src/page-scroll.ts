import { placeRows } from "./sticky-row-place";
import { zoomAt } from "./zoom";

// The app title can wrap and its filters can change height. Reserve the space
// the sticky bars actually cover for native Tab, Shift+Tab and anchor scrolling.
// `onBack` hears where the title's way back leads, for a header that stands in the title's row.
export function observeAppScroll(page: HTMLElement, onBack: (back: { name: string; href: string } | null) => void) {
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
  // A header in the title's row shows the title once the work has scrolled under it (phone-header.css).
  const hasTitle = page.dataset.phoneHeader === "title";
  // The name on a ProfileHeader is read there until it has gone under the header.
  const scrolled = () => {
    header.toggleAttribute("data-scrolled", window.scrollY > 0);
    const person = main.querySelector(".interspan-profile-header h1");
    if (person) header.dataset.title = person.getBoundingClientRect().bottom < header.getBoundingClientRect().bottom ? (person.textContent ?? "") : "";
  };
  let wasBack = "";
  const name = () => {
    const title = main.querySelector(".interspan-heading[data-page-title], .interspan-profile-header");
    const back = title?.querySelector(":scope > .interspan-heading-back");
    const next = { name: back?.getAttribute("aria-label") ?? "", href: back?.getAttribute("href") ?? "" };
    header.dataset.title = title?.querySelector(".interspan-heading-title")?.textContent ?? "";
    scrolled();
    if (wasBack === next.name + next.href) return;
    wasBack = next.name + next.href;
    onBack(back ? next : null);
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
  const names = new MutationObserver(name);
  watch();
  const changes = new MutationObserver(watch);
  changes.observe(main, { childList: true });
  window.addEventListener("resize", measure);
  if (hasTitle) {
    window.addEventListener("scroll", scrolled, { passive: true });
    names.observe(main, { characterData: true, childList: true, subtree: true });
    name();
    scrolled();
  }
  return () => {
    window.removeEventListener("scroll", scrolled);
    names.disconnect();
    header.removeAttribute("data-scrolled");
    window.removeEventListener("resize", measure);
    changes.disconnect();
    resize.disconnect();
    main.removeAttribute("data-scroll-heading");
    html.style.removeProperty("--interspan-app-scroll-top");
  };
}
