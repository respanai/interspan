"use client";
import { useLayoutEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { measureOverflow } from "./scroll-state";

/** How long the bar stays after the last scroll, so a reader sees where they are once they stop. */
const LINGER = 800;

/**
 * The scrollbar of a box that scrolls, drawn by Interspan over the content. The browser's own bar is removed everywhere
 * (scroll.css): where bars always show, it would take room, so a box that scrolls would be taller or narrower than one that
 * does not. This one takes none. It lies inside the box's padding on its end edge, shows while the box scrolls and while
 * the pointer is over it, grows under the pointer and can be dragged. Keys, the wheel, touch and screen readers scroll the
 * box itself, as before. Render it right after the box, in a parent that is positioned: the box is the element before it
 * (past another bar, for a box that scrolls both ways).
 */
export function ScrollThumb(props: { axis: "x" | "y" }) {
  const thumb = useRef<HTMLSpanElement>(null);
  const isX = props.axis === "x";
  useLayoutEffect(() => {
    const bar = thumb.current;
    const box = bar ? boxOf(bar) : null;
    if (!bar || !box) return;
    let linger = 0;
    const place = () => {
      const client = isX ? box.clientWidth : box.clientHeight;
      const full = isX ? box.scrollWidth : box.scrollHeight;
      const scrolls = measureOverflow(box, isX ? "x" : "y") > 1;
      bar.toggleAttribute("data-scrolls", scrolls);
      if (!scrolls) return;
      const length = Math.max(24, (client / full) * client);
      const at = ((isX ? box.scrollLeft : box.scrollTop) / (full - client)) * (client - length);
      bar.style.setProperty("--interspan-thumb-length", `${length}px`);
      bar.style.setProperty("--interspan-thumb-at", `${at}px`);
      // Laid over the box exactly, wherever the box sits in its parent.
      bar.style.setProperty("--interspan-thumb-left", `${box.offsetLeft}px`);
      bar.style.setProperty("--interspan-thumb-top", `${box.offsetTop}px`);
      bar.style.setProperty("--interspan-thumb-width", `${box.offsetWidth}px`);
      bar.style.setProperty("--interspan-thumb-height", `${box.offsetHeight}px`);
    };
    const onScroll = () => {
      place();
      bar.setAttribute("data-active", "");
      window.clearTimeout(linger);
      linger = window.setTimeout(() => bar.removeAttribute("data-active"), LINGER);
    };
    const onEnter = () => bar.setAttribute("data-over", "");
    const onLeave = () => bar.removeAttribute("data-over");
    place();
    // Text in a new font is wider or narrower, and an inline run is not something a ResizeObserver sees.
    void document.fonts?.ready.then(place);
    box.addEventListener("scroll", onScroll, { passive: true });
    box.addEventListener("pointerenter", onEnter);
    box.addEventListener("pointerleave", onLeave);
    const resize = new ResizeObserver(place);
    resize.observe(box);
    for (const child of Array.from(box.children)) resize.observe(child);
    return () => {
      window.clearTimeout(linger);
      box.removeEventListener("scroll", onScroll);
      box.removeEventListener("pointerenter", onEnter);
      box.removeEventListener("pointerleave", onLeave);
      resize.disconnect();
    };
  }, [isX]);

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
    const length = Math.max(24, (client / full) * client);
    const ratio = (full - client) / Math.max(1, client - length);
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
