"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

// Once one floating thing has shown, the next shows at once, so moving along a row of them reads as one gesture.
let lastClosed = 0;
const WARM = 300;

/**
 * Opens after a pause under a pointer, at once on keyboard focus; closes on leave, blur and Escape.
 * top: above its anchor, or below when there is no room. bottom: under it from its start edge, or above when there is no room,
 * so the line it came from stays readable.
 */
function useFloating(delays: { open: number; close: number }, forced: boolean | undefined, side: "top" | "bottom") {
  // The anchor is kept in state, so what is read from it while rendering (its mode, its dialog) is current.
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
  const floating = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [hovered, setHovered] = useState(false);
  const open = forced ?? hovered;

  const later = (next: boolean, wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setHovered(next);
      if (!next) lastClosed = Date.now();
    }, wait);
  };
  // Opened while another had just closed: it skips the wait and arrives without moving.
  const [isInstant, setIsInstant] = useState(false);
  const show = (now = false) => {
    const isWarm = Date.now() - lastClosed < WARM;
    setIsInstant(isWarm);
    later(true, now || isWarm ? 0 : delays.open);
  };
  const hide = () => later(false, delays.close);

  useLayoutEffect(() => {
    const a = anchor;
    const f = floating.current;
    if (!open || !a || !f) return;
    // A popover sits in the top layer, so it shows above an open modal dialog as well as the page.
    if (typeof f.showPopover === "function" && !f.matches(":popover-open")) f.showPopover();
    const place = () => {
      // The gap comes from the stylesheet, resolved to pixels: a token is a formula, never a number to parse.
      const gap = parseFloat(getComputedStyle(f).scrollMarginTop) || 0;
      const r = (a.firstElementChild ?? a).getBoundingClientRect();
      const clamp = (v: number, size: number, room: number) => Math.min(Math.max(gap, v), room - size - gap);
      const height = f.offsetHeight;
      const above = r.top - gap - height;
      const below = r.bottom + gap;
      const fitsAbove = above >= gap;
      const fitsBelow = below + height + gap <= innerHeight;
      // Its side when it fits there, else the other side, else the side with more room; then kept inside the window.
      const roomier = innerHeight - r.bottom > r.top ? below : above;
      const preferred = side === "bottom" ? (fitsBelow ? below : fitsAbove ? above : roomier) : fitsAbove ? above : fitsBelow ? below : roomier;
      const top = Math.max(gap, Math.min(preferred, innerHeight - height - gap));
      const left =
        side === "bottom"
          ? clamp(r.left, f.offsetWidth, innerWidth)
          : clamp(r.left + r.width / 2 - f.offsetWidth / 2, f.offsetWidth, innerWidth);
      f.style.left = `${Math.round(left)}px`;
      f.style.top = `${Math.round(top)}px`;
    };
    place();
    // Its content can change size after it opens (an image loads, the words change to Copied), so it is placed again.
    const observer = new ResizeObserver(place);
    observer.observe(f);
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
    };
  }, [open, anchor, side]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && later(false, 0);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const anchorProps = {
    ref: setAnchor,
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && show(),
    onPointerLeave: hide,
    onFocus: () => show(true),
    onBlur: hide,
  };
  // A floating thing leaves the page's flow, so it takes the mode of where it was anchored.
  const mode = anchor?.closest<HTMLElement>("[data-mode]")?.dataset.mode;
  // Inside an open modal dialog everything outside it is inert, so the floating thing goes into the dialog.
  const container = open && typeof document !== "undefined" ? (anchor?.closest<HTMLElement>("dialog[open]") ?? document.body) : null;
  return { anchor, anchorProps, floating, show, hide, mode, container, isOpen: open, instant: isInstant ? "" : undefined };
}

/** A few words about the thing under the pointer or in focus: what a click does, or what a mark means. The words also describe it to a screen reader. */
export function Tooltip(props: { content: string; open?: boolean; children: ReactNode }) {
  const id = useId();
  const { anchor, anchorProps, floating, mode, container, isOpen, instant } = useFloating({ open: 400, close: 0 }, props.open, "top");
  // The words describe the thing only while they show. The description is taken off when the tip closes, when the
  // thing inside changes, and when the tooltip goes, so it never points at nothing.
  useEffect(() => {
    const target = anchor?.firstElementChild;
    if (!target || !isOpen) return;
    target.setAttribute("aria-describedby", id);
    return () => {
      if (target.getAttribute("aria-describedby") === id) target.removeAttribute("aria-describedby");
    };
  });
  return (
    <>
      <span className="interspan-floating-anchor" {...anchorProps}>
        {props.children}
      </span>
      {container
        ? createPortal(
            <div ref={floating} id={id} role="tooltip" popover="manual" className="interspan interspan-tooltip" data-mode={mode} data-instant={instant}>
              {props.content}
            </div>,
            container,
          )
        : null}
    </>
  );
}

/** A look at what a link leads to, beside it, before you follow it. The card stays open while the pointer is on it. */
export function HoverCard(props: { content: ReactNode; children: ReactNode }) {
  const { anchorProps, floating, show, hide, mode, container, instant } = useFloating({ open: 300, close: 150 }, undefined, "bottom");
  return (
    <>
      <span className="interspan-floating-anchor" {...anchorProps}>
        {props.children}
      </span>
      {container
        ? createPortal(
            <div ref={floating} popover="manual" className="interspan interspan-hover-card" data-mode={mode} data-instant={instant} onPointerEnter={() => show(true)} onPointerLeave={hide}>
              {props.content}
            </div>,
            container,
          )
        : null}
    </>
  );
}
