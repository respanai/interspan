import { createComputed, createEffect, createSignal, createUniqueId, onCleanup, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import type { ButtonSize } from "./button";
import { Clearable } from "./clearable";
import { flag, passThrough, type ControlPassThroughProps } from "./flag";
import { createPlacement, floatingHost } from "./float";
import { isSpent, spendPress } from "./press";
import { ScrollThumb } from "./scroll-thumb";
import { firstStop, tabStops } from "./tab-stops";

/** panel: one width, 320, for fields and lists, so it never changes as they do. fit: as wide as its words, up to that. */
export type PopoverWidth = "panel" | "fit";

type Look =
  | {
      /** secondary (the default): a small filled button, level with Picker and Menu. plain: the same with no fill. inline:
       * quiet words in a line of text or a table's cell, such as "+3". */
      variant?: "secondary" | "plain" | "inline";
      /** A mark before the words. */
      leftIcon?: JSX.Element;
      icon?: never;
    }
  | {
      /** A mark alone, on a plain square button. The label is read out and not shown. */
      icon: JSX.Element;
      variant?: never;
      leftIcon?: never;
    };

/**
 * A button that opens a small panel over the page: a few fields, a short list, or what a "+3" stands for. The panel is the
 * surface Picker and Menu open, under the button and kept inside the window.
 * Focus moves into it, to the Field with `autoFocus` or else the first stop, and comes back to the button. Escape, a press elsewhere and Tab past its end close it. It works
 * inside a Dialog, and a Picker or a Menu works inside it.
 * For a list of actions use Menu, for a choice Picker, for a task that needs an answer Dialog.
 */
export function Popover(
  props: Look & {
    /** The button's words. */
    label: string;
    /** What is set now, after the label ("5 to 50"), so a filter reads without opening it. */
    value?: string;
    /** Joins a cross to the button while there is a `value`, which clears it. Not for an icon or inline. */
    onClear?: () => void;
    /** A name over the content. Also read out with the button, so give one where the label can't stand alone ("+3"). */
    title?: string;
    /** small when left out. */
    size?: ButtonSize;
    /** The edge of the button the panel lines up with: end for a button at the end of a row. */
    align?: "start" | "end";
    /** How wide the panel is. */
    width?: PopoverWidth;
    disabled?: boolean;
    /** What it holds, its parts 16 apart. As a function it is handed `close`, for a button that applies and is done. */
    children: JSX.Element | ((close: () => void) => JSX.Element);
  } & (
      | {
        /** Give both to hold the open state yourself; leave `open` out and the Popover holds it. */
        open: boolean;
        /** Runs when it asks to open or close. */
        onOpenChange: (open: boolean) => void;
      }
      | {
        /** Whether it is open. */
        open?: undefined;
        /** Runs when it asks to open or close. */
        onOpenChange?: (open: boolean) => void;
      }
    ) &
    ControlPassThroughProps,
) {
  const id = createUniqueId();
  const [trigger, setTrigger] = createSignal<HTMLButtonElement>();
  const [isOpenHere, setIsOpenHere] = createSignal(false);
  const isOpen = () => props.open ?? isOpenHere();
  const change = (next: boolean) => {
    if (props.open === undefined) setIsOpenHere(next);
    props.onOpenChange?.(next);
  };
  // When it closes, however it does, focus still inside goes back to the button. This runs before the panel is taken away.
  createComputed(() => {
    if (!isOpen() && document.getElementById(id)?.contains(document.activeElement)) trigger()?.focus({ preventScroll: true });
  });
  const isInline = () => props.variant === "inline";
  const Button = () => (
    <button
      {...passThrough(props)}
      ref={setTrigger}
      type="button"
      class={isInline() ? "interspan-popover-inline" : "interspan-button interspan-picker"}
      data-size={isInline() ? undefined : (props.size ?? "small")}
      data-variant={isInline() ? undefined : props.icon ? "plain" : (props.variant ?? "secondary")}
      data-icon-only={flag(props.icon !== undefined)}
      data-open={flag(isOpen())}
      aria-label={props.icon || props.title ? [props.label, props.value, props.title].filter(Boolean).join(", ") : undefined}
      aria-haspopup="dialog"
      aria-expanded={isOpen()}
      aria-controls={isOpen() ? id : undefined}
      disabled={props.disabled}
      onClick={() => change(!isOpen())}
    >
      <Show
        when={!props.icon}
        fallback={
          <span class="interspan-button-icon" data-side="only" aria-hidden="true">
            {props.icon}
          </span>
        }
      >
        <Show when={!isInline()} fallback={props.label}>
          <Show when={props.leftIcon}>
            <span class="interspan-button-icon" data-side="left" aria-hidden="true">
              {props.leftIcon}
            </span>
          </Show>
          <span class="interspan-button-label">
            <Show when={props.value} fallback={props.label}>
              <span class="interspan-picker-label">{props.label} </span>
              {props.value}
            </Show>
          </span>
          <span class="interspan-picker-arrow" aria-hidden="true" />
        </Show>
      </Show>
    </button>
  );
  return (
    <>
      <Show when={props.onClear && !props.icon && !isInline()} fallback={<Button />}>
        <Clearable
          label={props.label}
          size={props.size ?? "small"}
          variant={props.variant === "plain" ? "plain" : "secondary"}
          disabled={props.disabled}
          onClear={
            props.value
              ? () => {
                  props.onClear?.();
                  trigger()?.focus({ preventScroll: true });
                }
              : undefined
          }
        >
          <Button />
        </Clearable>
      </Show>
      <Show when={isOpen() && trigger()} keyed>
        {(button) => (
          <PopoverPanel id={id} trigger={button} name={props.title ?? props.label} title={props.title} width={props.width ?? "panel"} alignEnd={props.align === "end"} onClose={() => change(false)}>
            {props.children}
          </PopoverPanel>
        )}
      </Show>
    </>
  );
}

/** The open panel. It is made when the popover opens and gone when it closes, so its fields start fresh each time. */
function PopoverPanel(props: {
  id: string;
  trigger: HTMLButtonElement;
  name: string;
  title?: string;
  width: PopoverWidth;
  alignEnd: boolean;
  onClose: () => void;
  children: JSX.Element | ((close: () => void) => JSX.Element);
}) {
  const trigger = props.trigger;
  const [panel, setPanel] = createPlacement(() => true, () => trigger, "bottom", false, props.alignEnd);

  // Focus goes in when it opens.
  createEffect(() => {
    const el = panel();
    if (!el || el.contains(document.activeElement)) return;
    const start = firstStop(el);
    start.focus({ preventScroll: true });
    // What is already filled in is chosen whole, so typing replaces it.
    if (start instanceof HTMLInputElement) start.select();
  });

  // What the panel opens itself (a Picker's list, a Menu) sits inside it, so a press or focus there is not outside. Nor is
  // a toast, which may answer what the panel just did.
  const isInside = (target: EventTarget | null) =>
    !(target instanceof Node) || trigger.contains(target) || panel()?.contains(target) || (target instanceof Element && target.closest(".interspan-toaster") !== null);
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

  const host = floatingHost(trigger, true);
  return (
    <Portal mount={host.container ?? undefined}>
      <div
        ref={setPanel}
        id={props.id}
        popover="manual"
        class="interspan interspan-picker-panel interspan-popover"
        data-mode={host.mode}
        data-width={props.width}
        role="dialog"
        aria-label={props.name}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        // Solid hands a portal's events to what holds the button: a press in the panel is not a press on the row it sits in.
        onClick={(e) => e.stopPropagation()}
      >
        <div class="interspan-popover-body interspan-sized interspan-scroll" data-axis="y" data-size="small">
          <Show when={props.title}>
            <p class="interspan-popover-title">{props.title}</p>
          </Show>
          {typeof props.children === "function" ? props.children(props.onClose) : props.children}
        </div>
        <ScrollThumb axis="y" />
      </div>
    </Portal>
  );
}
