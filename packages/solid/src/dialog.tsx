import { createEffect, createUniqueId, type JSX } from "solid-js";
import { holdPage } from "./hold";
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
  children: JSX.Element;
}) {
  let dialog!: HTMLDialogElement;
  const id = createUniqueId();
  // The card's padding is on an inner wrapper, so the dialog element itself is only the veil.
  // A press closes it only when it both starts and ends there: selecting text and letting go outside keeps it open.
  let isPressOnVeil = false;
  holdPage(() => props.open);
  createEffect(() => {
    if (props.open && !dialog.open) {
      dialog.showModal();
      // Focus starts on the first thing to fill in or press in the body, not on the cross.
      dialog
        .querySelector<HTMLElement>(".interspan-dialog-head ~ * :is(input, textarea, select, button, a[href]), .interspan-dialog-head ~ :is(input, textarea, select, button, a[href])")
        ?.focus();
    }
    if (!props.open && dialog.open) dialog.close();
  });
  return (
    <dialog
      ref={dialog}
      class="interspan-dialog"
      aria-labelledby={id}
      onClose={() => props.onClose()}
      onPointerDown={(e) => (isPressOnVeil = e.target === e.currentTarget)}
      // The veil, the cross and Escape all close the element, and its close event tells the page once.
      onClick={(e) => {
        if (isPressOnVeil && e.target === e.currentTarget) e.currentTarget.close();
        isPressOnVeil = false;
      }}
    >
      <div class="interspan-dialog-body">
        <div class="interspan-dialog-head">
          <Text as="h2" size="heading" id={id}>
            {props.title}
          </Text>
          <button class="interspan-dialog-close" type="button" aria-label={props.closeLabel ?? "Close"} onClick={() => dialog.close()} />
        </div>
        {props.children}
      </div>
    </dialog>
  );
}
