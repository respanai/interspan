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

/** Every control of a form, whether its form gets a value from it or not: a Switch has none, and a Picker may have no name. */
const CONTROLS = "input, textarea, select, [aria-checked], [aria-pressed]";
const stateOf = (control: Element) =>
  control instanceof HTMLInputElement && (control.type === "checkbox" || control.type === "radio")
    ? control.checked
    : "value" in control && !(control instanceof HTMLButtonElement)
      ? control.value
      : (control.getAttribute("aria-checked") ?? control.getAttribute("aria-pressed"));

/** What a form holds now, to tell one that was written in from one left as it opened. Panels open over it are left out. */
export const writtenIn = (dialog: HTMLDialogElement | null | undefined) => {
  const form = dialog?.querySelector<HTMLFormElement>("form.interspan-dialog-form");
  return form ? JSON.stringify([...form.querySelectorAll(CONTROLS)].filter((control) => !control.closest("[popover]")).map(stateOf)) : "";
};

/** The page's own form around this place, which no other form can stand in. */
export const formAround = (element: Element | null | undefined) => element?.parentElement?.closest("form") ?? null;

/** Where a dialog with a form of its own goes when it is written inside one: out of it, and still in the same mode and page. */
export const outsideForm = (form: Element) => form.parentElement?.closest<HTMLElement>("dialog, [data-mode], .interspan-page, .interspan") ?? document.body;

/** Focus for the first of `names` a dialog's form holds, in the order they stand. A Picker or a day keeps its value in an
 * input nobody can reach, so the button that opens it takes the focus. */
export function focusField(dialog: Element | null | undefined, names: Readonly<Record<string, unknown>>) {
  const named = Array.from(dialog?.querySelectorAll<HTMLInputElement>(".interspan-dialog-form [name]") ?? []);
  const first = named.find((el) => el.name in names);
  const isOutOfReach = first && (first.type === "hidden" || first.closest("[hidden]") !== null);
  (isOutOfReach ? first.closest(".interspan-field")?.querySelector<HTMLElement>("button") : first)?.focus();
}

/** Opens a dialog again after the browser closed it over the page's no: a second Escape closes one whatever the page asks. */
export function reopen(dialog: HTMLDialogElement, isWanted: () => boolean) {
  requestAnimationFrame(() => {
    if (isWanted() && !dialog.open && dialog.isConnected) dialog.showModal();
  });
}
