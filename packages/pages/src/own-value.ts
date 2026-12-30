import { useEffect, useRef, useState, type Ref } from "react";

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
export function useOwnValue<T>(props: { value?: T; defaultValue?: T; onChange?: (value: T) => void }, first: T): [T, (value: T) => void] {
  const [own, setOwn] = useState(props.defaultValue ?? first);
  const change = (value: T) => {
    if (props.value === undefined) setOwn(() => value);
    props.onChange?.(value);
  };
  return [props.value === undefined ? own : props.value, change];
}

/** Runs when the form around a control is reset, for one that keeps its own value: the browser puts back only what it wrote itself. */
export function useFormReset(control: HTMLElement | null, onReset: () => void) {
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    const form = control?.closest("form");
    if (!form) return;
    // The event comes before the browser puts its own values back.
    const reset = (e: Event) => setTimeout(() => e.defaultPrevented || latest.current());
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [control]);
}

/** Hands an element to the ref a page gave, for a component that keeps the element itself too. */
export function giveRef<T>(ref: Ref<T> | undefined, element: T | null) {
  if (typeof ref === "function") ref(element);
  else if (ref) ref.current = element;
}
