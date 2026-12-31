import { createContext, createEffect, createSignal, createUniqueId, For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { createPlacement, floatingHost } from "./float";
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
export const SummaryHead = (props: { children: JSX.Element }) => <NameWithoutTip.Provider value="head">{props.children}</NameWithoutTip.Provider>;


/** Where a card stands and what it describes, when its anchor holds more than the thing itself. */
type Parts = { over: string; focus?: string };
const describedIn = (anchor: Element | undefined, parts?: Parts) => (parts ? (parts.focus ? anchor?.querySelector(parts.focus) : anchor) : anchor?.firstElementChild);

/** Whether an ellipsis ends any of its words. */
const isCut = (el: Element) => [el, ...el.querySelectorAll("*")].some((part) => part.scrollWidth > part.clientWidth && getComputedStyle(part).textOverflow === "ellipsis");

/**
 * Opens after a pause under a mouse that moved onto it, at once on keyboard focus; closes on leave, blur and Escape.
 * top: above its anchor, or below when there is no room. bottom: under it from its start edge, or above when there is no room,
 * so the line it came from stays readable.
 */
function createFloating(delays: { open: number; close: number }, forced: () => boolean | undefined, side: "top" | "topStart" | "bottom", whenCut: () => boolean | undefined = () => false, onArrive?: () => void, parts?: Parts) {
  const id = createUniqueId();
  const [anchor, setAnchor] = createSignal<HTMLElement>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const [hovered, setHovered] = createSignal(false);
  const isOpen = () => forced() ?? hovered();

  const settle = (next: boolean) => {
    clearTimeout(timer);
    setHovered(next);
    if (!next) lastClosed = Date.now();
  };
  const later = (next: boolean, wait: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => settle(next), wait);
  };
  // Opened while another had just closed: it skips the wait and arrives without moving.
  const [isInstant, setIsInstant] = createSignal(false);
  const show = (now = false) => {
    if (leaving?.from !== settle) leaving?.close();
    leaving = undefined;
    const isWarm = Date.now() - lastClosed < WARM;
    setIsInstant(isWarm);
    later(true, now || isWarm ? 0 : delays.open);
  };
  const hide = () => {
    leaving = { from: settle, close: () => settle(false) };
    later(false, delays.close);
  };

  const [floating, setFloating] = createPlacement(isOpen, () => (parts ? anchor()?.querySelector(parts.over) : anchor()?.firstElementChild) ?? anchor(), side);

  createEffect(() => {
    if (!isOpen()) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && later(false, 0);
    addEventListener("keydown", onKey);
    onCleanup(() => removeEventListener("keydown", onKey));
  });
  onCleanup(() => clearTimeout(timer));
  onMount(watchMouse);

  // The words describe the thing only while they show. The description is taken off when the tip closes, when the
  // thing inside changes, and when the tooltip goes, so it never points at nothing.
  createEffect(() => {
    const target = describedIn(anchor(), parts);
    if (!target || !isOpen()) return;
    // What already describes the thing, as a field's error, is read out first and stays.
    const words = () => (target.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((word) => word && word !== id);
    target.setAttribute("aria-describedby", [...words(), id].join(" "));
    onCleanup(() => {
      const left = words().join(" ");
      if (left) target.setAttribute("aria-describedby", left);
      else target.removeAttribute("aria-describedby");
    });
  });

  const arrive = (now: boolean) => {
    const el = anchor();
    if (whenCut() && !(el && isCut(el))) return;
    onArrive?.();
    show(now);
  };
  // The mouse is on it and has not moved there yet.
  let isWaiting = false;
  const anchorProps = {
    ref: setAnchor,
    onPointerEnter: () => (isWaiting = true),
    onPointerMove: (e: PointerEvent) => {
      if (!isWaiting || !isMouseMove(e)) return;
      isWaiting = false;
      arrive(false);
    },
    onPointerLeave: () => {
      isWaiting = false;
      hide();
    },
    // A press has answered what the words would say. They would only cover what it opened.
    onPointerDown: () => {
      isWaiting = false;
      later(false, 0);
    },
    onFocusIn: (e: FocusEvent) => (e.target as Element).matches(":focus-visible") && arrive(true),
    onFocusOut: hide,
  };
  const host = () => floatingHost(anchor(), isOpen());
  return { id, anchorProps, arrive, dismiss: () => later(false, 0), floating, setFloating, show, hide, host, instant: () => (isInstant() ? "" : undefined) };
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
  children: JSX.Element;
}) {
  const f = createFloating({ open: 400, close: 100 }, () => props.open, "top", () => props.whenCut);
  return (
    <>
      <span class="interspan-floating-anchor" {...f.anchorProps}>
        {props.children}
      </span>
      <Show when={f.host().container}>
        {(container) => (
          <Portal mount={container()}>
            <div ref={f.setFloating} id={f.id} role="tooltip" popover="manual" class="interspan interspan-tooltip" data-mode={f.host().mode} data-instant={f.instant()} onPointerEnter={() => f.show(true)} onPointerLeave={f.hide}>
              <span class="interspan-tooltip-words">
                {props.content}
                <Show when={props.keys}>
                  {(keys) => (
                    <span class="interspan-tooltip-keys">
                      <For each={keys()}>{(name) => <Kbd>{name}</Kbd>}</For>
                    </span>
                  )}
                </Show>
              </span>
              <Show when={props.detail}>
                <span class="interspan-tooltip-detail">{props.detail}</span>
              </Show>
            </div>
          </Portal>
        )}
      </Show>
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
    children: JSX.Element;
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
      preview: JSX.Element;
      title?: never;
      description?: never;
    }
  ),
) {
  const f = createFloating({ open: 300, close: 150 }, () => undefined, "top", undefined, () => props.onArrive?.());
  let root: HTMLSpanElement | undefined;
  // Inside a link the focus lands on the link, which stands for all that is in it.
  onMount(() => {
    const link = root?.closest<HTMLElement>("a[href]");
    if (!link) return;
    const onFocus = () => link.matches(":focus-visible") && f.arrive(true);
    link.addEventListener("focus", onFocus);
    link.addEventListener("blur", f.hide);
    onCleanup(() => {
      link.removeEventListener("focus", onFocus);
      link.removeEventListener("blur", f.hide);
    });
  });
  const mark = (el: HTMLSpanElement) => {
    root = el;
    f.anchorProps.ref(el);
  };
  return (
    <>
      <span class="interspan-floating-anchor" {...f.anchorProps} ref={mark}>
        <NameWithoutTip.Provider value="opener">{props.children}</NameWithoutTip.Provider>
      </span>
      <Card floating={f}>
        {props.preview ?? (
          <div class="interspan-hover-card-text">
            <span class="interspan-hover-card-title">{props.title}</span>
            <span class="interspan-hover-card-description">{props.description}</span>
          </div>
        )}
      </Card>
    </>
  );
}

function Card(props: { floating: ReturnType<typeof createFloating>; children: JSX.Element }) {
  const f = props.floating;
  return (
    <Show when={f.host().container}>
      {(container) => (
        <Portal mount={container()}>
          <div
            ref={f.setFloating}
            id={f.id}
            popover="manual"
            class="interspan interspan-hover-card"
            data-mode={f.host().mode}
            data-instant={f.instant()}
            onPointerEnter={() => f.show(true)}
            onPointerLeave={f.hide}
          >
            {props.children}
          </div>
        </Portal>
      )}
    </Show>
  );
}

/**
 * A HoverCard for a part that another component draws. It draws nothing itself: put last inside the element that holds the
 * parts, it opens over any of them (`over`, a selector), stands by the first, and stays put from one to the next.
 * `focus` is what takes the keyboard's focus there; without one it is the element itself.
 */
export function PartCard(props: Parts & { children: JSX.Element }) {
  const parts = { over: props.over, focus: props.focus };
  const f = createFloating({ open: 300, close: 150 }, () => undefined, "topStart", undefined, undefined, parts);
  let mark!: HTMLSpanElement;
  let isOver = false;
  onMount(() => {
    const anchor = mark.parentElement;
    if (!anchor) return;
    f.anchorProps.ref(anchor);
    const partOf = (at: EventTarget | null) => at instanceof Element && anchor.contains(at) && at.closest(parts.over) !== null;
    const isFocus = (at: EventTarget | null) => at === describedIn(anchor, parts);
    const on = {
      pointermove: (e: PointerEvent) => {
        if (isOver || !isMouseMove(e) || !partOf(e.target)) return;
        isOver = true;
        f.arrive(false);
      },
      pointerout: (e: PointerEvent) => {
        if (!isOver || partOf(e.relatedTarget)) return;
        isOver = false;
        f.hide();
      },
      pointerdown: (e: PointerEvent) => {
        if (partOf(e.target)) isOver = true;
        f.dismiss();
      },
      focusin: (e: FocusEvent) => isFocus(e.target) && (e.target as Element).matches(":focus-visible") && f.arrive(true),
      focusout: (e: FocusEvent) => isFocus(e.target) && f.hide(),
    };
    const all = Object.entries(on) as [string, EventListener][];
    for (const [name, run] of all) anchor.addEventListener(name, run);
    onCleanup(() => {
      for (const [name, run] of all) anchor.removeEventListener(name, run);
    });
  });
  return (
    <>
      <span ref={mark} hidden />
      <Card floating={f}>{props.children}</Card>
    </>
  );
}
