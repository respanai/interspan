"use client";
import { createContext, useCallback, useEffect, useId, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { floatingHost, usePlacement } from "./float";
import { Kbd } from "./kbd";
import { isMouseMove, watchMouse } from "./mouse-move";

// Once one floating thing has shown, the next shows at once, so moving along a row of them reads as one gesture.
let lastClosed = 0;
const WARM = 300;
// One shows at a time. A tip stays a moment after the pointer leaves, so the pointer can cross onto it; the next one ends that moment.
let leaving: { from: object; close: () => void } | undefined;

/** Where a Name opens no tip of its own: the thing that opens a HoverCard, which says more, and the head of a Summary, which says all of it in words. */
export const NameWithoutTip = createContext<"opener" | "head" | undefined>(undefined);
/** The head of a Summary, which a server can draw too. */
export const SummaryHead = (props: { children: ReactNode }) => <NameWithoutTip.Provider value="head">{props.children}</NameWithoutTip.Provider>;


/** Where a card stands and what it describes, when its anchor holds more than the thing itself. */
type Parts = { over: string; focus?: string };
const describedIn = (anchor: Element | null, parts?: Parts) => (parts ? (parts.focus ? anchor?.querySelector(parts.focus) : anchor) : anchor?.firstElementChild);

/** Whether an ellipsis ends any of its words. */
const isCut = (el: Element) => [el, ...el.querySelectorAll("*")].some((part) => part.scrollWidth > part.clientWidth && getComputedStyle(part).textOverflow === "ellipsis");

/**
 * Opens after a pause under a mouse that moved onto it, at once on keyboard focus; closes on leave, blur and Escape.
 * top: above its anchor, or below when there is no room. bottom: under it from its start edge, or above when there is no room,
 * so the line it came from stays readable.
 */
function useFloating(delays: { open: number; close: number }, forced: boolean | undefined, side: "top" | "topStart" | "bottom", whenCut = false, onArrive?: () => void, parts?: Parts) {
  const id = useId();
  // The anchor is kept in state, so what is read from it while rendering (its mode, its dialog) is current.
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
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

  const floating = usePlacement(open, (parts ? anchor?.querySelector(parts.over) : anchor?.firstElementChild) ?? anchor, side);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && later(false, 0);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(watchMouse, []);

  // The words describe the thing only while they show. The description is taken off when the tip closes, when the
  // thing inside changes, and when the tooltip goes, so it never points at nothing.
  useEffect(() => {
    const target = describedIn(anchor, parts);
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
  // The mouse is on it and has not moved there yet.
  const isWaiting = useRef(false);
  const anchorProps = {
    ref: setAnchor,
    onPointerEnter: () => {
      isWaiting.current = true;
    },
    onPointerMove: (e: PointerEvent) => {
      if (!isWaiting.current || !isMouseMove(e)) return;
      isWaiting.current = false;
      arrive(false);
    },
    onPointerLeave: () => {
      isWaiting.current = false;
      hide();
    },
    // A press has answered what the words would say. They would only cover what it opened.
    onPointerDown: () => {
      isWaiting.current = false;
      later(false, 0);
    },
    onFocus: (e: FocusEvent) => e.target.matches(":focus-visible") && arrive(true),
    onBlur: hide,
  };
  const { mode, container } = floatingHost(anchor, open);
  return { id, anchor, anchorProps, arrive, dismiss: () => later(false, 0), floating, show, hide, mode, container, instant: isInstant ? "" : undefined };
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
  const card = useFloating({ open: 300, close: 150 }, undefined, "top", false, props.onArrive);
  const { anchor, arrive, hide } = card;
  // Inside a link the focus lands on the link, which stands for all that is in it.
  useEffect(() => {
    const link = anchor?.closest<HTMLElement>("a[href]");
    if (!link) return;
    const onFocus = () => link.matches(":focus-visible") && arrive(true);
    link.addEventListener("focus", onFocus);
    link.addEventListener("blur", hide);
    return () => {
      link.removeEventListener("focus", onFocus);
      link.removeEventListener("blur", hide);
    };
  });
  return (
    <>
      <span className="interspan-floating-anchor" {...card.anchorProps}>
        <NameWithoutTip.Provider value="opener">{props.children}</NameWithoutTip.Provider>
      </span>
      <Card floating={card}>
        {props.preview ?? (
          <div className="interspan-hover-card-text">
            <span className="interspan-hover-card-title">{props.title}</span>
            <span className="interspan-hover-card-description">{props.description}</span>
          </div>
        )}
      </Card>
    </>
  );
}

function Card(props: { floating: ReturnType<typeof useFloating>; children: ReactNode }) {
  const { id, floating, show, hide, mode, container, instant } = props.floating;
  if (!container) return null;
  return createPortal(
    <div ref={floating} id={id} popover="manual" className="interspan interspan-hover-card" data-mode={mode} data-instant={instant} onPointerEnter={() => show(true)} onPointerLeave={hide}>
      {props.children}
    </div>,
    container,
  );
}

/**
 * A HoverCard for a part that another component draws. It draws nothing itself: put last inside the element that holds the
 * parts, it opens over any of them (`over`, a selector), stands by the first, and stays put from one to the next.
 * `focus` is what takes the keyboard's focus there; without one it is the element itself.
 */
export function PartCard(props: Parts & { children: ReactNode }) {
  const { over, focus } = props;
  const card = useFloating({ open: 300, close: 150 }, undefined, "topStart", false, undefined, { over, focus });
  const { anchor, anchorProps, arrive, dismiss, hide } = card;
  const setAnchor = anchorProps.ref;
  const mark = useCallback((el: HTMLElement | null) => setAnchor(el?.parentElement ?? null), [setAnchor]);
  const isOver = useRef(false);
  useEffect(() => {
    if (!anchor) return;
    const partOf = (at: EventTarget | null) => at instanceof Element && anchor.contains(at) && at.closest(over) !== null;
    const isFocus = (at: EventTarget | null) => at === describedIn(anchor, { over, focus });
    const on = {
      pointermove: (e: globalThis.PointerEvent) => {
        if (isOver.current || !isMouseMove(e) || !partOf(e.target)) return;
        isOver.current = true;
        arrive(false);
      },
      pointerout: (e: globalThis.PointerEvent) => {
        if (!isOver.current || partOf(e.relatedTarget)) return;
        isOver.current = false;
        hide();
      },
      pointerdown: (e: globalThis.PointerEvent) => {
        if (partOf(e.target)) isOver.current = true;
        dismiss();
      },
      focusin: (e: globalThis.FocusEvent) => isFocus(e.target) && (e.target as Element).matches(":focus-visible") && arrive(true),
      focusout: (e: globalThis.FocusEvent) => isFocus(e.target) && hide(),
    };
    const all = Object.entries(on) as [string, EventListener][];
    for (const [name, run] of all) anchor.addEventListener(name, run);
    return () => {
      for (const [name, run] of all) anchor.removeEventListener(name, run);
    };
  });
  return (
    <>
      <span ref={mark} hidden />
      <Card floating={card}>{props.children}</Card>
    </>
  );
}
