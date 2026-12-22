import { onCleanup, onMount } from "solid-js";

/** What a Tab can land on. */
export const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1']), [contenteditable='true']";

/**
 * Makes a region a Tab stop only when the keyboard needs it to be one: when nothing inside it can take focus (so its
 * text can still be scrolled or read from the keyboard), and, for a scrolling region, only while it really scrolls.
 * A region holding a field or a button is never a stop of its own; Tab goes straight to what is in it.
 */
export function focusStop(el: () => HTMLElement | undefined, kind: "panel" | "scroll") {
  onMount(() => {
    const region = el();
    if (!region) return;
    const update = () => {
      const holdsFocusable = Array.from(region.querySelectorAll(FOCUSABLE)).some((c) => c !== region);
      const scrolls = region.scrollHeight > region.clientHeight + 1 || region.scrollWidth > region.clientWidth + 1;
      const isStop = !holdsFocusable && (kind === "panel" || scrolls);
      if (isStop) region.setAttribute("tabindex", "0");
      else region.removeAttribute("tabindex");
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(region);
    const mutation = new MutationObserver(update);
    mutation.observe(region, { childList: true, subtree: true });
    onCleanup(() => {
      resize.disconnect();
      mutation.disconnect();
    });
  });
}
