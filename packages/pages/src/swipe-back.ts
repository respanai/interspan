// A finger drawn toward the end on a detail goes back to what it was opened from. For every framework; menu-swipe.ts calls it.

import { zoomAt } from "./zoom";

/** What goes back: a Heading's arrow, or a control of the app's own inside `data-way-back`, whose value is the address it leads to. */
const ARROW = ".interspan-heading-back, [data-way-back]";
/** What lies over the page and is swiped away whole. */
const PANEL = ".interspan-inspector:not([data-standing]), .interspan-side-panel[data-open]";
/** How many pages are remembered as they looked. */
const MOST = 6;
/** How long the page before may take to come, before the one in view comes back. */
const WAIT = 800;

export type WayBack = {
  /** Presses it. */
  press: () => void;
  /** What the finger draws away. */
  moves: HTMLElement;
  /** Where it leads, when that is another page. */
  href?: string;
};

const mainOf = (page: HTMLElement) => page.querySelector<HTMLElement>(":scope > .interspan-page-body > .interspan-page-main:not([data-under])");

/** The way back from where a finger is: out of the panel under it, or else from the page. */
export function wayBackFrom(at: Element, page: HTMLElement): WayBack | undefined {
  const panel = at.closest<HTMLElement>(PANEL);
  const over = at.closest("dialog, [popover], [role='dialog']");
  // A dialog or a menu is not a detail, and holds still.
  if (over && !(panel && (over.contains(panel) || panel.contains(over)))) return;
  if (panel) {
    const back = panel.querySelector<HTMLElement>(".interspan-inspector-head > [data-mark='back']");
    // A sheet from the window's foot is drawn down to close, so only a step back in it goes sideways.
    if (!back && at.closest("[data-foot]")) return;
    const close = back ?? panel.querySelector<HTMLElement>(".interspan-inspector-close") ?? panel.querySelector<HTMLElement>(".interspan-side-panel-cross")?.closest("button");
    // Back inside a panel leaves the panel where it is. Closing takes it away with its frame.
    const frame = back ? panel : panel.closest<HTMLElement>(".interspan-app-frame-side, .interspan-dock-panel, dialog") ?? panel;
    return close ? { press: () => close.click(), moves: frame } : undefined;
  }
  if (document.documentElement.hasAttribute("data-interspan-hold")) return;
  const main = mainOf(page);
  const find = () => {
    const mark = main && Array.from(main.querySelectorAll<HTMLElement>(ARROW)).find((el) => el.getClientRects().length > 0);
    const control = mark?.matches("a, button") ? mark : mark?.querySelector<HTMLElement>("a, button");
    return mark && control ? { mark, control } : undefined;
  };
  const way = find();
  if (!main || !way) return;
  // A page that was still loading may have drawn its title anew under the finger.
  const press = () => (way.control.isConnected ? way.control : find()?.control)?.click();
  return { press, moves: main, href: way.control.getAttribute("href") ?? (way.mark.dataset.wayBack || undefined) };
}

const addressOf = (href: string) => {
  const url = new URL(href, location.href);
  return url.pathname + url.search;
};

/** Remembers how each page looked as it was left by a press, to show it under the one drawn away. Returns what ends it. */
export function rememberPages(page: HTMLElement, isOn: () => boolean) {
  const looks = new Map<string, { copy: HTMLElement; scrolled: [number, number, number][]; top: number }>();
  const keep = (e: Event) => {
    const main = mainOf(page);
    if (!main || !isOn() || page.hasAttribute("data-going-back") || !(e.target instanceof Element) || !main.contains(e.target) || !e.target.closest("a, button, [role='button'], li, tr")) return;
    const copy = main.cloneNode(true) as HTMLElement;
    const scrolled: [number, number, number][] = [];
    main.querySelectorAll("*").forEach((el, i) => { if (el.scrollTop || el.scrollLeft) scrolled.push([i, el.scrollTop, el.scrollLeft]); });
    const address = location.pathname + location.search;
    looks.delete(address);
    looks.set(address, { copy, scrolled, top: main.getBoundingClientRect().top });
    if (looks.size > MOST) looks.delete(looks.keys().next().value!);
  };
  page.addEventListener("click", keep, true);
  return {
    /** Lays the page at an address under `main`, as it was left. Returns what takes it away. */
    show(href: string | undefined, main: HTMLElement) {
      const look = href === undefined ? undefined : looks.get(addressOf(href));
      if (!look || !main.parentElement) return () => {};
      const copy = look.copy.cloneNode(true) as HTMLElement;
      const all = Array.from(copy.querySelectorAll<HTMLElement>("*"));
      const box = main.getBoundingClientRect();
      copy.setAttribute("data-under", "");
      copy.setAttribute("aria-hidden", "true");
      copy.inert = true;
      const zoom = zoomAt(main);
      copy.style.cssText = `top: 0; left: 0; width: ${box.width / zoom}px`;
      // Two radios of one name would undo each other, and two things of one id mislead what names them.
      for (const el of [copy, ...all]) for (const name of ["id", "name", "autofocus"]) el.removeAttribute(name);
      // The page's own room over it follows what its page holds, which is two pages for now.
      const body = main.parentElement, room = body.style.paddingBlockStart;
      body.style.paddingBlockStart = getComputedStyle(body).paddingBlockStart;
      main.before(copy);
      const stands = copy.getBoundingClientRect();
      copy.style.top = `${(look.top - stands.top) / zoom}px`;
      copy.style.left = `${(box.left - stands.left) / zoom}px`;
      for (const [i, top, left] of look.scrolled) all[i]?.scrollTo({ top, left, behavior: "instant" });
      for (const el of all) if (el.matches("iframe, video, audio, object, embed")) el.remove();
      return () => {
        copy.remove();
        body.style.paddingBlockStart = room;
      };
    },
    stop: () => page.removeEventListener("click", keep, true),
  };
}

/** Goes back, and calls `done` once what the press led to is in view, or nothing came of it. */
export function goBack(way: WayBack, page: HTMLElement, done: () => void) {
  const main = mainOf(page) ?? page;
  let isDone = false;
  const end = () => {
    if (isDone) return;
    isDone = true;
    changes.disconnect();
    clearTimeout(late);
    // A frame for what the new page does as it comes, such as scrolling to where it was left.
    requestAnimationFrame(() => requestAnimationFrame(done));
  };
  const from = location.href;
  const changes = new MutationObserver(() => {
    if (way.href === undefined || location.href !== from) end();
  });
  changes.observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "data-open"] });
  const late = setTimeout(end, WAIT);
  way.press();
}
