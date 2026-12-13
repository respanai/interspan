import { useEffect } from "react";

/**
 * While an overlay is open, the page under it stands still. Where the window draws a scrollbar beside the page, its
 * room is kept, so nothing moves sideways; where it draws none (a phone, overlay scrollbars, a page that fits), no
 * room is added. Measured before the page is held, while the scrollbar is still there.
 */
export function useHoldPage(isOpen: boolean) {
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    root.setAttribute("data-interspan-hold", window.innerWidth > root.clientWidth ? "gutter" : "");
    return () => root.removeAttribute("data-interspan-hold");
  }, [isOpen]);
}
