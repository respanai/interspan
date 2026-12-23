import { createEffect, createSignal, onCleanup, untrack, type Accessor } from "solid-js";

/** Give `value` and `onChange` to own it, or leave `value` out, with a `defaultValue` or not, to let the control keep it. */
export type OwnValue<T> =
  | {
    /** What it holds, when the page owns it. */
    value: T;
    /** Runs with the new value. */
    onChange: (value: T) => void;
    defaultValue?: never;
  }
  | {
    /** What it holds, when the page owns it. */
    value?: undefined;
    /** Runs with the new value. */
    onChange?: (value: T) => void;
    /** What it starts with, when it keeps its own. */
    defaultValue?: T;
  };

/** The value the page holds, or the control's own while the page holds none, and what changes it. */
export function ownValue<T>(props: { value?: T; defaultValue?: T; onChange?: (value: T) => void }, first: T): [Accessor<T>, (value: T) => void] {
  const [own, setOwn] = createSignal(untrack(() => props.defaultValue ?? first));
  const change = (value: T) => {
    if (props.value === undefined) setOwn(() => value);
    props.onChange?.(value);
  };
  return [() => (props.value === undefined ? own() : props.value), change];
}

/** Runs when the form around a control is reset, for one that keeps its own value: the browser puts back only what it wrote itself. */
export function onFormReset(control: () => HTMLElement | undefined, onReset: () => void) {
  createEffect(() => {
    const form = control()?.closest("form");
    if (!form) return;
    // The event comes before the browser puts its own values back.
    const reset = (e: Event) => setTimeout(() => e.defaultPrevented || onReset());
    form.addEventListener("reset", reset);
    onCleanup(() => form.removeEventListener("reset", reset));
  });
}

/** Puts a control back to the value the page holds, when the page did not take what was written. */
export function hold(control: { value: string }, value: string | undefined) {
  if (value !== undefined && control.value !== value) control.value = value;
}

// A hidden input is written by its attribute alone, so a reset form leaves it with what the control shows.
declare module "solid-js" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface ExplicitAttributes {
      value: string;
    }
  }
}
