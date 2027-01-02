"use client";
import { useId, useState, type ReactNode } from "react";
import type { ButtonSize } from "./button";
import { Clearable } from "./clearable";
import { flag, passThrough, type ControlPassThroughProps } from "./flag";
import { PopoverPanel, type PopoverWidth } from "./popover-panel";

export type { PopoverWidth } from "./popover-panel";

type Look =
  | {
      /** secondary (the default): a small filled button, level with Picker and Menu. plain: the same with no fill. inline:
       * quiet words in a line of text or a table's cell, such as "+3". */
      variant?: "secondary" | "plain" | "inline";
      /** A mark before the words. */
      leftIcon?: ReactNode;
      icon?: never;
    }
  | {
      /** A mark alone, on a plain square button. The label is read out and not shown. */
      icon: ReactNode;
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
    children: ReactNode | ((close: () => void) => ReactNode);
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
  const id = useId();
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const [isOpenHere, setIsOpenHere] = useState(false);
  const isOpen = props.open ?? isOpenHere;
  const change = (next: boolean) => {
    if (props.open === undefined) setIsOpenHere(next);
    props.onOpenChange?.(next);
  };
  const isInline = props.variant === "inline";
  const button = (
    <button
      {...passThrough(props)}
      ref={setTrigger}
      type="button"
      className={isInline ? "interspan-popover-inline" : "interspan-button interspan-picker"}
      data-size={isInline ? undefined : (props.size ?? "small")}
      data-variant={isInline ? undefined : props.icon ? "plain" : (props.variant ?? "secondary")}
      data-icon-only={flag(props.icon !== undefined)}
      data-open={flag(isOpen)}
      aria-label={props.icon || props.title ? [props.label, props.value, props.title].filter(Boolean).join(", ") : undefined}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={isOpen ? id : undefined}
      disabled={props.disabled}
      onClick={() => change(!isOpen)}
    >
      {props.icon ? (
        <span className="interspan-button-icon" data-side="only" aria-hidden="true">
          {props.icon}
        </span>
      ) : isInline ? (
        props.label
      ) : (
        <>
          {props.leftIcon ? (
            <span className="interspan-button-icon" data-side="left" aria-hidden="true">
              {props.leftIcon}
            </span>
          ) : null}
          <span className="interspan-button-label">
            {props.value ? <span className="interspan-picker-label">{props.label} </span> : props.label}
            {props.value}
          </span>
          <span className="interspan-picker-arrow" aria-hidden="true" />
        </>
      )}
    </button>
  );
  return (
    <>
      {props.onClear && !props.icon && !isInline ? (
        <Clearable
          label={props.label}
          size={props.size ?? "small"}
          variant={props.variant === "plain" ? "plain" : "secondary"}
          disabled={props.disabled}
          onClear={
            props.value
              ? () => {
                  props.onClear?.();
                  trigger?.focus({ preventScroll: true });
                }
              : undefined
          }
        >
          {button}
        </Clearable>
      ) : (
        button
      )}
      {isOpen && trigger ? (
        <PopoverPanel id={id} trigger={trigger} name={props.title ?? props.label} title={props.title} width={props.width ?? "panel"} alignEnd={props.align === "end"} onClose={() => change(false)}>
          {props.children}
        </PopoverPanel>
      ) : null}
    </>
  );
}
