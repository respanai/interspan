import { zoomAt } from "./zoom";

/** The least room under a card. */
const GUTTER = 16;

/**
 * Keeps an open dialog's top where it opened. It opens in the middle of the window; when what it holds grows or shrinks
 * (the next step, an error, a file picked) only its foot moves, so the title never jumps. It moves up only for a card
 * that would run past the window's foot, and stands in the middle again when the window changes size.
 */
export function holdTop(dialog: HTMLDialogElement): () => void {
  let top = 0;
  const place = () => {
    const room = window.innerHeight / zoomAt(dialog) - dialog.offsetHeight;
    dialog.style.marginBlock = `${Math.max(0, Math.min(top, Math.max(room / 2, room - GUTTER)))}px auto`;
  };
  const center = () => {
    dialog.style.marginBlock = "";
    top = dialog.offsetTop;
    place();
  };
  center();
  const resize = new ResizeObserver(place);
  resize.observe(dialog);
  window.addEventListener("resize", center);
  return () => {
    resize.disconnect();
    window.removeEventListener("resize", center);
  };
}

/** What a form holds now, to tell one that was written in from one left as it opened. */
export const writtenIn = (dialog: HTMLDialogElement | null | undefined) => {
  const form = dialog?.querySelector<HTMLFormElement>("form.interspan-dialog-form");
  return form ? JSON.stringify([...new FormData(form)].map(([name, value]) => [name, typeof value === "string" ? value : value.name])) : "";
};
