import { createEffect, onCleanup, type Accessor } from "solid-js";

// A search can open inside the phone menu. Keep the first hold until both close.
let holds = 0;

/**
 * While an overlay is open, the page under it stands still. Where the window draws a scrollbar beside the page, its
 * room is kept, so nothing moves sideways; where it draws none (a phone, overlay scrollbars, a page that fits), no
 * room is added. Measured before the page is held, while the scrollbar is still there.
 */
export function holdPage(isOpen: Accessor<boolean>) {
  createEffect(() => {
    if (!isOpen()) return;
    const root = document.documentElement;
    if (holds++ === 0) root.setAttribute("data-interspan-hold", window.innerWidth > root.clientWidth ? "gutter" : "");
    onCleanup(() => { if (--holds === 0) root.removeAttribute("data-interspan-hold"); });
  });
}
