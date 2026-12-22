"use client";
import { useLayoutEffect, type RefObject } from "react";

/** What a Tab can land on. */
export const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1']), [contenteditable='true']";

/**
 * Makes a region a Tab stop only when the keyboard needs it to be one: when nothing inside it can take focus (so its
 * text can still be scrolled or read from the keyboard), and, for a scrolling region, only while it really scrolls.
 * A region holding a field or a button is never a stop of its own; Tab goes straight to what is in it.
 */
export function useFocusStop(ref: RefObject<HTMLElement | null>, kind: "panel" | "scroll") {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const holdsFocusable = Array.from(el.querySelectorAll(FOCUSABLE)).some((c) => c !== el);
      const scrolls = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
      const isStop = !holdsFocusable && (kind === "panel" || scrolls);
      if (isStop) el.setAttribute("tabindex", "0");
      else el.removeAttribute("tabindex");
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(el);
    const mutation = new MutationObserver(update);
    mutation.observe(el, { childList: true, subtree: true });
    return () => {
      resize.disconnect();
      mutation.disconnect();
    };
  }, [ref, kind]);
}
