"use client";
import { useLayoutEffect, type RefObject } from "react";

/**
 * Marks a scrolling region with data-scrolls while its content is longer than it, so it holds the wheel only then. A
 * region with nothing to scroll hands every wheel to the page.
 */
export function useScrollState(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const scrolls = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
      if (scrolls) el.setAttribute("data-scrolls", "");
      else el.removeAttribute("data-scrolls");
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(el);
    for (const child of Array.from(el.children)) resize.observe(child);
    const mutation = new MutationObserver(update);
    mutation.observe(el, { childList: true, subtree: true });
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [ref]);
}
