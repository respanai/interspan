import { createEffect, onCleanup, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { createPlacement, floatingHost } from "./float";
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
  children: JSX.Element | ((close: () => void) => JSX.Element);
}) {
  const trigger = props.trigger;
  const card = props.card;
  const [panel, setPanel] = createPlacement(() => true, () => card?.by ?? trigger, "bottom", false, props.alignEnd);

  // Focus goes in when it opens.
  createEffect(() => {
    const el = panel();
    if (!el || el.contains(document.activeElement)) return;
    const start = card ? el : firstStop(el);
    moveFocus(start);
    // What is already filled in is chosen whole, so typing replaces it.
    if (start instanceof HTMLInputElement) start.select();
  });

  // What the panel opens itself (a Picker's list, a Menu) sits inside it, so a press or focus there is not outside. Nor is
  // a toast, which may answer what the panel just did.
  const isInside = (target: EventTarget | null) =>
    !(target instanceof Node) || trigger.contains(target) || card?.isOpener(target) || panel()?.contains(target) || (target instanceof Element && target.closest(".interspan-toaster") !== null);
  // One open inside this one is on top of it, and closes first.
  const hasInner = () => panel()?.querySelector(".interspan-popover") != null;
  // A press that closed what is on top has done its work, and so has the focus it moves.
  let isPressSpent = false;
  const onPress = (e: Event) => {
    isPressSpent = isSpent(e) || hasInner();
    if (isPressSpent || isInside(e.target)) return;
    spendPress(e);
    props.onClose();
  };
  const onFocus = (e: Event) => {
    if (!isPressSpent && !isInside(e.target)) props.onClose();
  };
  const onRelease = () => (isPressSpent = false);
  // Whatever is open inside takes Escape first and marks it as used.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || hasInner()) return;
    e.preventDefault();
    props.onClose();
    trigger.focus({ preventScroll: true });
  };
  document.addEventListener("pointerdown", onPress, true);
  document.addEventListener("pointerup", onRelease, true);
  document.addEventListener("focusin", onFocus);
  addEventListener("keydown", onKey);
  onCleanup(() => {
    document.removeEventListener("pointerdown", onPress, true);
    document.removeEventListener("pointerup", onRelease, true);
    document.removeEventListener("focusin", onFocus);
    removeEventListener("keydown", onKey);
  });

  // The panel is drawn at the end of the page but belongs after its button: Tab past its last stop goes on from the
  // button, and Shift Tab before its first goes back to it.
  const onKeyDown = (e: KeyboardEvent) => {
    const el = panel();
    if (e.key !== "Tab" || e.defaultPrevented || !el) return;
    const stops = tabStops(el);
    const at = document.activeElement;
    const isLeaving = stops.length === 0 || (e.shiftKey ? at === stops[0] || at === el : at === stops[stops.length - 1]);
    if (!isLeaving) return;
    if (e.shiftKey) e.preventDefault();
    trigger.focus({ preventScroll: true });
    props.onClose();
  };

  const content = () => (typeof props.children === "function" ? props.children(props.onClose) : props.children);
  const host = floatingHost(trigger, true);
  return (
    <Portal mount={host.container ?? undefined}>
      <div
        ref={setPanel}
        id={props.id}
        popover="manual"
        class={card ? "interspan interspan-hover-card interspan-popover" : "interspan interspan-picker-panel interspan-popover"}
        data-mode={host.mode}
        data-width={props.width}
        role="dialog"
        aria-label={props.name}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        // Solid hands a portal's events to what holds the button: a press in the panel is not a press on the row it sits in.
        onClick={(e) => {
          // A link leads on from a card, so the card is done. An app that follows links itself hears it at the document.
          if (card && e.target instanceof Element && e.target.closest("a[href]")) props.onClose();
          else e.stopPropagation();
        }}
      >
        <Show when={!card} fallback={content()}>
          <div class="interspan-popover-body interspan-sized interspan-scroll" data-axis="y" data-size="small">
            <Show when={props.title}>
              <p class="interspan-popover-title">{props.title}</p>
            </Show>
            {content()}
          </div>
          <ScrollThumb axis="y" />
        </Show>
      </div>
    </Portal>
  );
}
