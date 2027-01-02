"use client";
import { useId, useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { FOCUSABLE } from "./focus-stop";
import { measureNoMore, measureTogether } from "./layout-queue";
import { measureOverflow } from "./scroll-state";
import { zoomAt } from "./zoom";

/** How long the bar stays after the last scroll, so a reader sees where they are once they stop. */
const LINGER = 800;
/** The bar is never longer than this share of its track: its job is to say where the reader is, not to fill the box. */
const MOST = 0.5;
/** Nor shorter than this, so it can always be caught. */
const LEAST = 32;

/**
 * The scrollbar of a box that scrolls, drawn by Interspan over the content. The browser's own bar is removed everywhere
 * (scroll.css): where bars always show, it would take room, so a box that scrolls would be taller or narrower than one that
 * does not. This one takes none. It lies inside the box, inset from its end edge and its two ends, and shows only while the
 * box scrolls and while the pointer is on the bar's own lane, where it can be dragged. Nothing about it animates but its
 * opacity: it moves with the content, tied to the scroll in CSS where the browser can, so it never trails the text. Keys,
 * the wheel, touch and screen readers scroll the box itself, as before. Render it right after the box, in a parent that is
 * positioned: the box is the element before it (past another bar, for a box that scrolls both ways).
 */
export function ScrollThumb(props: { axis: "x" | "y" }) {
  const thumb = useRef<HTMLSpanElement>(null);
  const isX = props.axis === "x";
  const timeline = `--interspan-thumb-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  useLayoutEffect(() => {
    const bar = thumb.current;
    const box = bar ? boxOf(bar) : null;
    const parent = bar?.parentElement;
    if (!bar || !box || !parent) return;
    let linger = 0;
    let travel = 0;
    let isOurStop = false;
    // The bar follows the scroll on the compositor: the box names its scroll as a timeline, the parent lets its sibling see it.
    const scope = parent.style.getPropertyValue("timeline-scope");
    parent.style.setProperty("timeline-scope", scope ? `${scope}, ${timeline}` : timeline);
    const own = box.style.getPropertyValue("scroll-timeline");
    box.style.setProperty("scroll-timeline", `${own ? `${own}, ` : ""}${timeline} ${isX ? "inline" : "block"}`);
    bar.style.setProperty("animation-timeline", timeline);
    const readScrolled = () => {
      const client = isX ? box.clientWidth : box.clientHeight;
      const full = isX ? box.scrollWidth : box.scrollHeight;
      return (isX ? box.scrollLeft : box.scrollTop) / Math.max(1, full - client);
    };
    // Where the browser cannot tie the bar to the scroll, this places it; where it can, the timeline wins.
    const placeAt = (scrolled: number) => bar.style.setProperty("--interspan-thumb-at", `${scrolled * travel}px`);
    // Which sides hold more, for a fade there (table.css).
    const tellMore = (scrolled: number, hidden: number) => {
      if (!isX) return;
      box.toggleAttribute("data-more-before", hidden > 1 && scrolled * hidden > 1);
      box.toggleAttribute("data-more-after", hidden > 1 && (1 - scrolled) * hidden > 1);
    };
    const measure = () => {
      const { hidden, mark } = measureOverflow(box, isX ? "x" : "y");
      const scrolls = hidden > 1;
      // A box that scrolls and holds nothing to focus or choose (code, a diff, a drawing) is itself a stop, so the keyboard can scroll it.
      const isStop = scrolls && !box.querySelector(`${FOCUSABLE}, [role="option"]`);
      const setStop = () => {
        mark();
        if (isStop && !box.hasAttribute("tabindex")) {
          box.tabIndex = 0;
          isOurStop = true;
        } else if (!isStop && isOurStop) {
          box.removeAttribute("tabindex");
          isOurStop = false;
        }
        bar.toggleAttribute("data-scrolls", scrolls);
      };
      if (!scrolls) {
        return () => {
          setStop();
          tellMore(0, 0);
        };
      }
      const css = getComputedStyle(bar);
      const end = parseFloat(css.getPropertyValue("--interspan-thumb-end")) || 0;
      const client = isX ? box.clientWidth : box.clientHeight;
      const full = isX ? box.scrollWidth : box.scrollHeight;
      const track = client - end * 2;
      const length = Math.max(LEAST, Math.min(track * MOST, (client / full) * track));
      // Laid over the box exactly, to the fraction of a pixel, wherever the box sits in its parent.
      const zoom = zoomAt(bar);
      const from = parent.getBoundingClientRect();
      const rect = box.getBoundingClientRect();
      const [left, top] = [parent.clientLeft, parent.clientTop];
      const scrolled = readScrolled();
      return () => {
        setStop();
        travel = Math.max(0, track - length);
        bar.style.setProperty("--interspan-thumb-length", `${length}px`);
        bar.style.setProperty("--interspan-thumb-travel", `${travel}px`);
        bar.style.setProperty("--interspan-thumb-left", `${(rect.left - from.left) / zoom - left}px`);
        bar.style.setProperty("--interspan-thumb-top", `${(rect.top - from.top) / zoom - top}px`);
        bar.style.setProperty("--interspan-thumb-width", `${rect.width / zoom}px`);
        bar.style.setProperty("--interspan-thumb-height", `${rect.height / zoom}px`);
        placeAt(scrolled);
        tellMore(scrolled, hidden);
      };
    };
    const place = () => measureTogether(measure);
    const onScroll = () => {
      const scrolled = readScrolled();
      placeAt(scrolled);
      tellMore(scrolled, box.scrollWidth - box.clientWidth);
      bar.setAttribute("data-active", "");
      window.clearTimeout(linger);
      linger = window.setTimeout(() => bar.removeAttribute("data-active"), LINGER);
    };
    place();
    // Text in a new font is wider or narrower, and an inline run is not something a ResizeObserver sees.
    void document.fonts?.ready.then(place);
    box.addEventListener("scroll", onScroll, { passive: true });
    const resize = new ResizeObserver(place);
    resize.observe(box);
    for (const child of Array.from(box.children)) resize.observe(child);
    return () => {
      measureNoMore(measure);
      window.clearTimeout(linger);
      box.removeEventListener("scroll", onScroll);
      resize.disconnect();
      const names = (value: string) => value.split(",").map((part) => part.trim()).filter((part) => part && !part.startsWith(timeline));
      parent.style.setProperty("timeline-scope", names(parent.style.getPropertyValue("timeline-scope")).join(", "));
      box.style.setProperty("scroll-timeline", names(box.style.getPropertyValue("scroll-timeline")).join(", "));
    };
  }, [isX, timeline]);

  // Dragging the bar moves the box by as much as the bar travels, scaled to the content.
  const onPointerDown = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const bar = e.currentTarget;
    const box = boxOf(bar);
    if (!box || e.button !== 0) return;
    e.preventDefault();
    bar.setPointerCapture(e.pointerId);
    bar.setAttribute("data-dragging", "");
    const start = isX ? e.clientX : e.clientY;
    const from = isX ? box.scrollLeft : box.scrollTop;
    const client = isX ? box.clientWidth : box.clientHeight;
    const full = isX ? box.scrollWidth : box.scrollHeight;
    const travel = parseFloat(bar.style.getPropertyValue("--interspan-thumb-travel")) || 1;
    const ratio = (full - client) / Math.max(1, travel);
    const move = (m: PointerEvent) => {
      const delta = ((isX ? m.clientX : m.clientY) - start) * ratio;
      if (isX) box.scrollLeft = from + delta;
      else box.scrollTop = from + delta;
    };
    const up = () => {
      bar.removeAttribute("data-dragging");
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      bar.removeEventListener("pointercancel", up);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
    bar.addEventListener("pointercancel", up);
  };

  return <span ref={thumb} className="interspan-scroll-thumb" data-axis={props.axis} aria-hidden="true" onPointerDown={onPointerDown} />;
}

/** The box a bar draws for: the element before it, past any other bar. */
function boxOf(bar: HTMLElement): HTMLElement | null {
  let el = bar.previousElementSibling;
  while (el?.classList.contains("interspan-scroll-thumb")) el = el.previousElementSibling;
  return el instanceof HTMLElement ? el : null;
}
