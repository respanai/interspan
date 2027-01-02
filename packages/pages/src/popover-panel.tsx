"use client";
import { useEffect, useLayoutEffect, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { floatingHost, usePlacement } from "./float";
import { moveFocus } from "./keyboard";
import { isSpent, spendPress } from "./press";
import { ScrollThumb } from "./scroll-thumb";
import { firstStop, tabStops } from "./tab-stops";

/** panel: one width, 320, for fields and lists, so it never changes as they do. fit: as wide as its words, up to that. */
export type PopoverWidth = "panel" | "fit";

/** The open panel. It is made when the popover opens and gone when it closes, so its fields start fresh each time. */
export function PopoverPanel(props: {
  id: string;
  trigger: HTMLElement;
  name: string;
  title?: string;
  width?: PopoverWidth;
  alignEnd?: boolean;
  /** It is a card, such as a ProfileCard: it has no body of its own, and focus starts on the card itself, as nothing in it was asked for yet. */
  card?: {
    /** What it stands by, where that is not what has the focus. */
    by: Element;
    /** Whether a press here is a press on what opened it. */
    isOpener: (target: Node) => boolean;
  };
  onClose: () => void;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const { trigger, onClose, card } = props;
  const panel = usePlacement(true, card?.by ?? trigger, "bottom", false, props.alignEnd);
  const isCard = card !== undefined;
  const isOpener = card?.isOpener;

  // Focus goes in when it opens. When it closes, however it does, focus still inside goes back to the button.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (!el.contains(document.activeElement)) {
      const start = isCard ? el : firstStop(el);
      moveFocus(start);
      // What is already filled in is chosen whole, so typing replaces it.
      if (start instanceof HTMLInputElement) start.select();
    }
    return () => {
      if (el.contains(document.activeElement)) trigger.focus({ preventScroll: true });
    };
  }, [panel, trigger, isCard]);

  // What the panel opens itself (a Picker's list, a Menu) sits inside it, so a press or focus there is not outside. Nor is
  // a toast, which may answer what the panel just did.
  useEffect(() => {
    const isInside = (target: EventTarget | null) =>
      !(target instanceof Node) || trigger.contains(target) || isOpener?.(target) || panel.current?.contains(target) || (target instanceof Element && target.closest(".interspan-toaster") !== null);
    // One open inside this one is on top of it, and closes first.
    const hasInner = () => panel.current?.querySelector(".interspan-popover") != null;
    // A press that closed what is on top has done its work, and so has the focus it moves.
    let isPressSpent = false;
    const onPress = (e: PointerEvent) => {
      isPressSpent = isSpent(e) || hasInner();
      if (isPressSpent || isInside(e.target)) return;
      spendPress(e);
      onClose();
    };
    const onFocus = (e: FocusEvent) => {
      if (!isPressSpent && !isInside(e.target)) onClose();
    };
    const onRelease = () => {
      isPressSpent = false;
    };
    // Whatever is open inside takes Escape first and marks it as used.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || hasInner()) return;
      e.preventDefault();
      onClose();
      trigger.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("pointerup", onRelease, true);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("pointerup", onRelease, true);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, panel, trigger, isOpener]);

  // The panel is drawn at the end of the page but belongs after its button: Tab past its last stop goes on from the
  // button, and Shift Tab before its first goes back to it.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = panel.current;
    if (e.key !== "Tab" || e.defaultPrevented || !el) return;
    const stops = tabStops(el);
    const at = document.activeElement;
    const isLeaving = stops.length === 0 || (e.shiftKey ? at === stops[0] || at === el : at === stops[stops.length - 1]);
    if (!isLeaving) return;
    if (e.shiftKey) e.preventDefault();
    trigger.focus({ preventScroll: true });
    onClose();
  };

  const content = typeof props.children === "function" ? props.children(onClose) : props.children;
  const { mode, container } = floatingHost(trigger, true);
  if (!container) return null;
  return createPortal(
    <div
      ref={panel}
      id={props.id}
      popover="manual"
      className={isCard ? "interspan interspan-hover-card interspan-popover" : "interspan interspan-picker-panel interspan-popover"}
      data-mode={mode}
      data-width={props.width}
      role="dialog"
      aria-label={props.name}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      // React hands a portal's events to what holds the button. A form in the panel is not that page's form, and a press in
      // the panel is not a press on the row the button sits in.
      onSubmit={(e) => e.stopPropagation()}
      onClick={(e) => {
        // A link leads on from a card, so the card is done. An app that follows links itself hears it at the document.
        if (isCard && e.target instanceof Element && e.target.closest("a[href]")) onClose();
        else e.stopPropagation();
      }}
    >
      {isCard ? (
        content
      ) : (
        <>
          <div className="interspan-popover-body interspan-sized interspan-scroll" data-axis="y" data-size="small">
            {props.title ? <p className="interspan-popover-title">{props.title}</p> : null}
            {content}
          </div>
          <ScrollThumb axis="y" />
        </>
      )}
    </div>,
    container,
  );
}
