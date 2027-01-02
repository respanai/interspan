import { zoomAt } from "./zoom";

/** Less than this is no keyboard: a browser can leave a few pixels behind when one goes. */
const LEAST = 40;
const NAMES = ["--interspan-window-height", "--interspan-window-top", "--interspan-window-scroll"];
let pages = 0;
let stop: (() => void) | undefined;

/**
 * Tells the styles what a phone's keyboard leaves of the window. The keyboard lies over the page and changes neither the
 * window's height nor `dvh`, so what fills the window would keep its foot, with the box being written in, under it. While
 * it is up, `--interspan-window-height` is the room over it, `--interspan-window-top` how far the browser moved that room
 * down the window, and `--interspan-window-scroll` the same down the page. Without a keyboard none of them is set.
 */
export function watchKeyboard(): () => void {
  if (pages++ === 0) stop = watch();
  let isOver = false;
  return () => {
    if (isOver) return;
    isOver = true;
    if (--pages === 0) stop?.();
  };
}

function watch() {
  const view = window.visualViewport;
  if (!view) return undefined;
  const html = document.documentElement;
  const clear = () => NAMES.forEach((name) => html.style.removeProperty(name));
  const measure = () => {
    const covered = Math.max(window.innerHeight, html.clientHeight) - view.height;
    // Pinched in, the window shows less of the page with no keyboard there.
    if (view.scale > 1.01 || covered < LEAST) return clear();
    const zoom = zoomAt(html);
    [view.height, view.offsetTop, view.pageTop].forEach((length, i) => html.style.setProperty(NAMES[i]!, `${Math.max(0, length) / zoom}px`));
  };
  measure();
  view.addEventListener("resize", measure);
  view.addEventListener("scroll", measure);
  window.addEventListener("resize", measure);
  return () => {
    view.removeEventListener("resize", measure);
    view.removeEventListener("scroll", measure);
    window.removeEventListener("resize", measure);
    clear();
  };
}
