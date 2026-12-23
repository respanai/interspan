"use client";
import { createContext, useEffect, useId, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { floatingHost, usePlacement } from "./float";
import { Kbd } from "./kbd";

// Once one floating thing has shown, the next shows at once, so moving along a row of them reads as one gesture.
let lastClosed = 0;
const WARM = 300;
// One shows at a time. A tip stays a moment after the pointer leaves, so the pointer can cross onto it; the next one ends that moment.
let leaving: { from: object; close: () => void } | undefined;

/** Where a Name opens no tip of its own: the thing that opens a HoverCard, which says more, and the head of a Summary, which says all of it in words. */
export const NameWithoutTip = createContext<"opener" | "head" | undefined>(undefined);
/** The head of a Summary, which a server can draw too. */
export const SummaryHead = (props: { children: ReactNode }) => <NameWithoutTip.Provider value="head">{props.children}</NameWithoutTip.Provider>;


/** Whether an ellipsis ends any of its words. */
const isCut = (el: Element) => [el, ...el.querySelectorAll("*")].some((part) => part.scrollWidth > part.clientWidth && getComputedStyle(part).textOverflow === "ellipsis");

/**
 * Opens after a pause under a pointer, at once on keyboard focus; closes on leave, blur and Escape.
 * top: above its anchor, or below when there is no room. bottom: under it from its start edge, or above when there is no room,
 * so the line it came from stays readable.
 */
function useFloating(delays: { open: number; close: number }, forced: boolean | undefined, side: "top" | "bottom", whenCut = false, onArrive?: () => void) {
  const id = useId();
  // The anchor is kept in state, so what is read from it while rendering (its mode, its dialog) is current.
  const [anchor, setAnchor] = useState<HTMLSpanElement | null>(null);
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
    if (leaving?.from !== timer) leaving?.close();
    leaving = undefined;
    const isWarm = Date.now() - lastClosed < WARM;
    setIsInstant(isWarm);
    later(true, now || isWarm ? 0 : delays.open);
  };
  const hide = () => {
    leaving = {
      from: timer,
      close: () => {
        clearTimeout(timer.current);
        setHovered(false);
        lastClosed = Date.now();
      },
    };
    later(false, delays.close);
  };

  const floating = usePlacement(open, anchor?.firstElementChild ?? anchor, side);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && later(false, 0);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // The words describe the thing only while they show. The description is taken off when the tip closes, when the
  // thing inside changes, and when the tooltip goes, so it never points at nothing.
  useEffect(() => {
    const target = anchor?.firstElementChild;
    if (!target || !open) return;
    // What already describes the thing, as a field's error, is read out first and stays.
    const words = () => (target.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((word) => word && word !== id);
    target.setAttribute("aria-describedby", [...words(), id].join(" "));
    return () => {
      const left = words().join(" ");
      if (left) target.setAttribute("aria-describedby", left);
      else target.removeAttribute("aria-describedby");
    };
  });

  const arrive = (now: boolean) => {
    if (whenCut && !(anchor && isCut(anchor))) return;
    onArrive?.();
    show(now);
  };
  const anchorProps = {
    ref: setAnchor,
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && arrive(false),
    onPointerLeave: hide,
    // A press has answered what the words would say. They would only cover what it opened.
    onPointerDown: () => later(false, 0),
    onFocus: (e: FocusEvent) => e.target.matches(":focus-visible") && arrive(true),
    onBlur: hide,
  };
  const { mode, container } = floatingHost(anchor, open);
  return { id, anchorProps, floating, show, hide, mode, container, instant: isInstant ? "" : undefined };
}

/**
 * A few words about the thing under the pointer or in focus: what a click does, or what a mark means. The words also
 * describe it to a screen reader. `keys` are the ones that do the same, each by its name: ["Command", "K"].
 * `detail` is a second line, for what the words leave open.
 */
export function Tooltip(props: {
  /** The words. */
  content: string;
  /** The keys that do the same, each by its name: ["Command", "K"]. */
  keys?: string[];
  /** A second line, for what the words leave open. */
  detail?: string;
  /** Only where an ellipsis ends the words under it, to say them whole. */
  whenCut?: boolean;
  /** Whether it is open. */
  open?: boolean;
  children: ReactNode;
}) {
  const { id, anchorProps, floating, show, hide, mode, container, instant } = useFloating({ open: 400, close: 100 }, props.open, "top", props.whenCut);
  return (
    <>
      <span className="interspan-floating-anchor" {...anchorProps}>
        {props.children}
      </span>
      {container
        ? createPortal(
            <div ref={floating} id={id} role="tooltip" popover="manual" className="interspan interspan-tooltip" data-mode={mode} data-instant={instant} onPointerEnter={() => show(true)} onPointerLeave={hide}>
              <span className="interspan-tooltip-words">
                {props.content}
                {props.keys ? (
                  <span className="interspan-tooltip-keys">
                    {props.keys.map((name) => (
                      <Kbd key={name}>{name}</Kbd>
                    ))}
                  </span>
                ) : null}
              </span>
              {props.detail ? <span className="interspan-tooltip-detail">{props.detail}</span> : null}
            </div>,
            container,
          )
        : null}
    </>
  );
}

/**
 * A look at what a link leads to, above it so the lines under it stay readable, before you follow it. The card stays open while the pointer is on it.
 * Give a `title` and a `description`, and the card sets them: the title in ink at body size over a soft line at label size,
 * at one width. Or give a `preview` of the thing itself: a specimen, a picture, or a Summary of what is known about it.
 */
export function HoverCard(
  props: {
    children: ReactNode;
    /** Called as the pointer or the focus arrives, a moment before it opens: where to start loading. */
    onArrive?: () => void;
  } & (
    | {
      title: string;
      /** A line about it. */
      description: string;
      preview?: never;
    }
    | {
      /** The thing itself, in place of a title and a line. */
      preview: ReactNode;
      title?: never;
      description?: never;
    }
  ),
) {
  const { id, anchorProps, floating, show, hide, mode, container, instant } = useFloating({ open: 300, close: 150 }, undefined, "top", false, props.onArrive);
  return (
    <>
      <span className="interspan-floating-anchor" {...anchorProps}>
        <NameWithoutTip.Provider value="opener">{props.children}</NameWithoutTip.Provider>
      </span>
      {container
        ? createPortal(
            <div ref={floating} id={id} popover="manual" className="interspan interspan-hover-card" data-mode={mode} data-instant={instant} onPointerEnter={() => show(true)} onPointerLeave={hide}>
              {props.preview ?? (
                <div className="interspan-hover-card-text">
                  <span className="interspan-hover-card-title">{props.title}</span>
                  <span className="interspan-hover-card-description">{props.description}</span>
                </div>
              )}
            </div>,
            container,
          )
        : null}
    </>
  );
}
