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
  const anchor = useRef<HTMLSpanElement>(null);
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
  const instant = useRef(false);
  const show = (now = false) => {
    instant.current = Date.now() - lastClosed < WARM;
    later(true, now || instant.current ? 0 : delays.open);
  };
  const hide = () => later(false, delays.close);

  useLayoutEffect(() => {
    const a = anchor.current;
    const f = floating.current;
    if (!open || !a || !f) return;
    const place = () => {
      const gap = parseFloat(getComputedStyle(f).getPropertyValue("--interspan-space-8"));
      const r = (a.firstElementChild ?? a).getBoundingClientRect();
      const clamp = (v: number, size: number, room: number) => Math.min(Math.max(gap, v), room - size - gap);
      const above = r.top - gap - f.offsetHeight;
      const below = r.bottom + gap;
      const fitsBelow = below + f.offsetHeight + gap <= innerHeight;
      const top = side === "bottom" ? (fitsBelow || above < gap ? below : above) : above >= gap ? above : below;
      const left =
        side === "bottom"
          ? clamp(r.left, f.offsetWidth, innerWidth)
          : clamp(r.left + r.width / 2 - f.offsetWidth / 2, f.offsetWidth, innerWidth);
      f.style.left = `${Math.round(left)}px`;
      f.style.top = `${Math.round(top)}px`;
    };
    place();
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    return () => {
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && later(false, 0);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const anchorProps = {
    ref: anchor,
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && show(),
    onPointerLeave: hide,
    onFocus: () => show(true),
    onBlur: hide,
  };
  // A floating thing leaves the page's flow, so it takes the theme of where it was anchored.
  const theme = () => anchor.current?.closest<HTMLElement>("[data-theme]")?.dataset.theme;
  const portal = (node: ReactNode) => (open && typeof document !== "undefined" ? createPortal(node, document.body) : null);
  return { anchorProps, floating, show, hide, theme, portal, instant: instant.current ? "" : undefined };
}

/** A few words about the thing under the pointer or in focus: what a click does, or what a mark means. The words also describe it to a screen reader. */
export function Tooltip(props: { content: string; open?: boolean; children: ReactNode }) {
  const id = useId();
  const f = useFloating({ open: 400, close: 0 }, props.open, "top");
  useEffect(() => f.anchorProps.ref.current?.firstElementChild?.setAttribute("aria-describedby", id), [id]);
  return (
    <>
      <span className="interspan-floating-anchor" {...f.anchorProps}>
        {props.children}
      </span>
      {f.portal(
        <div ref={f.floating} id={id} role="tooltip" className="interspan interspan-tooltip" data-theme={f.theme()} data-instant={f.instant}>
          {props.content}
        </div>,
      )}
    </>
  );
}

/** A look at what a link leads to, beside it, before you follow it. The card stays open while the pointer is on it. */
export function HoverCard(props: { content: ReactNode; children: ReactNode }) {
  const f = useFloating({ open: 300, close: 150 }, undefined, "bottom");
  return (
    <>
      <span className="interspan-floating-anchor" {...f.anchorProps}>
        {props.children}
      </span>
      {f.portal(
        <div ref={f.floating} className="interspan interspan-hover-card" data-theme={f.theme()} data-instant={f.instant} onPointerEnter={() => f.show(true)} onPointerLeave={f.hide}>
          {props.content}
        </div>,
      )}
    </>
  );
}
