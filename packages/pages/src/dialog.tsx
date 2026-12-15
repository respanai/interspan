"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { useHoldPage } from "./hold";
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
  /** Its buttons, the one it is for first: set in a row at the foot, a step further off than the body's parts are from
   * each other, so what to do reads apart from what to read or fill in. */
  actions?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  // The card's padding is on an inner wrapper, so the dialog element itself is only the veil.
  // A press closes it only when it both starts and ends there: selecting text and letting go outside keeps it open.
  const isPressOnVeil = useRef(false);
  useHoldPage(props.open);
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
      onPointerDown={(e) => (isPressOnVeil.current = e.target === e.currentTarget)}
      // The veil, the cross and Escape all close the element, and its close event tells the page once.
      onClick={(e) => {
        if (isPressOnVeil.current && e.target === e.currentTarget) e.currentTarget.close();
        isPressOnVeil.current = false;
      }}
    >
      <div className="interspan-dialog-body">
        <div className="interspan-dialog-head">
          <Text as="h2" size="heading" id={id}>
            {props.title}
          </Text>
          <button className="interspan-dialog-close" type="button" aria-label={props.closeLabel ?? "Close"} onClick={() => ref.current?.close()} />
        </div>
        <div className="interspan-dialog-content">{props.children}</div>
        {props.actions ? <div className="interspan-dialog-actions">{props.actions}</div> : null}
      </div>
    </dialog>
  );
}
