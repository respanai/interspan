const CAN_FOCUS = "a[href], button:not(:disabled), input:not(:disabled, [type='hidden']), select:not(:disabled), textarea:not(:disabled), summary, [tabindex], [contenteditable='true']";

/** What Tab reaches inside an element, in order. Of a group of radios Tab reaches one: the picked one, or the first when none is. */
export function tabStops(root: HTMLElement): HTMLElement[] {
  const all = Array.from(root.querySelectorAll<HTMLElement>(CAN_FOCUS)).filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0 && !el.closest("[inert]"));
  return all.filter((el) => {
    if (!(el instanceof HTMLInputElement) || el.type !== "radio" || !el.name || el.checked) return true;
    const group = all.filter((o): o is HTMLInputElement => o instanceof HTMLInputElement && o.type === "radio" && o.name === el.name && o.form === el.form);
    return !group.some((o) => o.checked) && group[0] === el;
  });
}

/** Whether focusing this brings up a phone's keyboard. */
const opensKeyboard = (el: HTMLElement) => el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !/^(checkbox|radio|range|button|submit|color|file)$/.test(el.type));

/** Where focus starts in a panel that just opened: the field marked autoFocus, else its first stop, or the panel itself when it has none, or when the stop
 * would bring up a phone's keyboard over what the panel says. */
export function firstStop(panel: HTMLElement): HTMLElement {
  const stops = tabStops(panel);
  const first = stops.find((el) => el.hasAttribute("data-autofocus")) ?? stops[0];
  return !first || (opensKeyboard(first) && matchMedia("(pointer: coarse)").matches) ? panel : first;
}

/** A key as the reader means it: read right to left, the left arrow goes on and the right one goes back. */
export function readingKey(e: { key: string; currentTarget: EventTarget | null }): string {
  if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || !(e.currentTarget instanceof Element)) return e.key;
  if (getComputedStyle(e.currentTarget).direction !== "rtl") return e.key;
  return e.key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
}

/** Whether this Tab leaves a panel: past its last stop, or with Shift before its first. */
export function isTabOut(e: { key: string; shiftKey: boolean }, panel: HTMLElement): boolean {
  if (e.key !== "Tab") return false;
  const stops = tabStops(panel);
  const at = document.activeElement;
  return stops.length === 0 || at === (e.shiftKey ? stops[0] : stops[stops.length - 1]) || (e.shiftKey && at === panel);
}

/** Reading goes on from here: focus lands on a part of the page that takes none of its own, with no ring and no scroll, and
 * the next Tab reaches what follows it. */
export function readFrom(el: HTMLElement) {
  if (!el.hasAttribute("tabindex")) {
    el.setAttribute("tabindex", "-1");
    el.setAttribute("data-read-from", "");
    el.addEventListener(
      "blur",
      () => {
        el.removeAttribute("tabindex");
        el.removeAttribute("data-read-from");
      },
      { once: true },
    );
  }
  el.focus({ preventScroll: true });
}
