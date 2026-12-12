"use client";
import { Text } from "./text";
import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * A card of paper over the page for one short task. Never full screen.
 * The page owns whether it is open. It closes on Escape, on the cross and on a press outside the card.
 */
export function Dialog(props: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (props.open && !el.open) el.showModal();
    if (!props.open && el.open) el.close();
  }, [props.open]);
  return (
    <dialog
      ref={ref}
      className="paper-dialog"
      aria-labelledby={id}
      onClose={props.onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
    >
      <div className="paper-dialog-head">
        <Text as="h2" size="heading" id={id}>
          {props.title}
        </Text>
        <button className="paper-dialog-close" type="button" aria-label="Close" onClick={props.onClose} />
      </div>
      {props.children}
    </dialog>
  );
}
