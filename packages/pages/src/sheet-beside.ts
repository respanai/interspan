/** Shared by @interspan/react and @interspan/solid: a sheet that leaves the page beside it in use, and the steps from its keys. */

/** From here up the page has room to work in beside a sheet. */
const ROOM = "(min-width: 1100px)";

let isHeldIn: boolean | undefined;
/** Whether a size container holds in what is fixed inside it, as it did before Safari 18.4, Chrome 129 and Firefox 133. An
 * app's page is one, so a sheet beside it would scroll away with it there. */
function isFixedHeldIn() {
  if (isHeldIn === undefined) {
    const box = document.createElement("div");
    const inside = document.createElement("div");
    box.style.cssText = "container-type: inline-size; position: absolute; top: 9px; visibility: hidden";
    inside.style.cssText = "position: fixed; top: 0";
    box.append(inside);
    document.body.append(box);
    isHeldIn = inside.getBoundingClientRect().top !== 0;
    box.remove();
  }
  return isHeldIn;
}

export const hasRoomBeside = () => matchMedia(ROOM).matches && !isFixedHeldIn();
export function watchRoomBeside(onChange: () => void) {
  const query = matchMedia(ROOM);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** What takes Escape before the sheet does: a dialog or a list open over the page. A toast and a tooltip take none. */
const isUnderOther = () => document.querySelector("dialog:modal, [popover]:popover-open:not(.interspan-toaster, .interspan-tooltip, .interspan-hover-card)") !== null;

/** Whether the sheet lies over the middle of something on the page. */
function covers(sheet: HTMLElement, one: Element) {
  const [over, under] = [sheet.getBoundingClientRect(), one.getBoundingClientRect()];
  const [x, y] = [(under.left + under.right) / 2, (under.top + under.bottom) / 2];
  return x > over.left && x < over.right && y > over.top && y < over.bottom;
}

/**
 * Opens the sheet over the page, or with `isBeside` leaves the page around it in use. Open the other way already, it
 * changes over where it stands. Returns what it needs undone.
 */
export function openSheet(sheet: HTMLDialogElement, isBeside: boolean, ask: () => void): (() => void) | undefined {
  if (sheet.open && sheet.matches(":modal") === isBeside) sheet.close();
  if (!sheet.open) {
    if (isBeside) sheet.show();
    else sheet.showModal();
    // The sheet itself takes focus, so no button rings and Tab starts at its first one.
    sheet.focus({ preventScroll: true });
  }
  if (!isBeside) return;
  // What lies over the sheet closes on the same press, so it is looked for on the way down.
  let isUnder = false;
  const look = () => {
    isUnder = isUnderOther();
  };
  // The browser closes only a modal on Escape. Beside the page the focus may be on the row that was pressed.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || isUnder) return;
    if (e.target instanceof Element && !sheet.contains(e.target) && e.target.matches("input, textarea, select, [contenteditable='true']")) return;
    ask();
  };
  // Focus never stands on something the sheet hides: the sheet makes way for it.
  const onFocus = (e: FocusEvent) => {
    if (e.target instanceof Element && !sheet.contains(e.target) && !e.target.closest("dialog, [popover]") && covers(sheet, e.target)) ask();
  };
  // A press on another row's words leaves the focus nowhere, and the row may be drawn anew. The sheet takes it, so the keys go on from that row.
  const onPress = (e: MouseEvent) => {
    const pressed = e.target instanceof Element ? e.target : null;
    requestAnimationFrame(() => {
      if (sheet.open && document.activeElement === document.body && pressed && (!pressed.isConnected || pressed.closest("[data-current]"))) sheet.focus({ preventScroll: true });
    });
  };
  document.addEventListener("focusin", onFocus);
  document.addEventListener("click", onPress);
  document.addEventListener("keydown", look, true);
  document.addEventListener("keydown", onKey);
  return () => {
    document.removeEventListener("focusin", onFocus);
    document.removeEventListener("click", onPress);
    document.removeEventListener("keydown", look, true);
    document.removeEventListener("keydown", onKey);
  };
}

/** Up and Down on the sheet itself, or on its steps, go to the thing before and after. Inside a section they keep their own use. */
export function stepSheet(e: KeyboardEvent, sheet: HTMLElement, onPrevious?: () => void, onNext?: () => void) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.target !== sheet && !(e.target instanceof Element && e.target.closest(".interspan-inspector-controls"))) return;
  const go = { ArrowUp: onPrevious, ArrowDown: onNext }[e.key];
  if (!go) return;
  e.preventDefault();
  startOver(sheet);
  go();
  keepFocus(sheet);
}

/** The next thing starts from its top. */
export const startOver = (inspector: Element | null | undefined) =>
  inspector?.querySelector(".interspan-inspector > .interspan-scroll-frame > .interspan-scroll, :scope > .interspan-scroll-frame > .interspan-scroll")?.scrollTo({ top: 0, behavior: "instant" });

/** A step held at the end of the list lets go of the focus. The sheet takes it, so the keys go on working. */
export function keepFocus(sheet: HTMLElement | null) {
  requestAnimationFrame(() => {
    const at = document.activeElement;
    if (sheet?.isConnected && (at === document.body || (at instanceof HTMLButtonElement && at.disabled && sheet.contains(at)))) sheet.focus({ preventScroll: true });
  });
}

/** What scrolls in a sheet from the window's foot: a drag moves that first. */
export const FOOT_LIST = ".interspan-scroll";
