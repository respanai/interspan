"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Text } from "./text";

/**
 * A card of paper over the page for one short task. Never full screen.
 * The page owns whether it is open. It closes on Escape, on the cross and on a press outside the card.
 */
export function Dialog(props: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Read out for the cross. */
  closeLabel?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (props.open && !el.open) {
      el.showModal();
      // Focus starts on the first thing to fill in or press in the body, not on the cross.
      el.querySelector<HTMLElement>(".interspan-dialog-head ~ * :is(input, textarea, select, button, a[href]), .interspan-dialog-head ~ :is(input, textarea, select, button, a[href])")?.focus();
    }
    if (!props.open && el.open) el.close();
  }, [props.open]);
  return (
    <dialog
      ref={ref}
      className="interspan-dialog"
      aria-labelledby={id}
      onClose={props.onClose}
      // A press on the veil lands on the dialog itself; a press on the card lands inside it.
      // Both close the element, and its close event tells the page once.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="interspan-dialog-head">
        <Text as="h2" size="heading" id={id}>
          {props.title}
        </Text>
        <button className="interspan-dialog-close" type="button" aria-label={props.closeLabel ?? "Close"} onClick={() => ref.current?.close()} />
      </div>
      {props.children}
    </dialog>
  );
}
