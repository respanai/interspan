/** What answers a press itself, so the row under it does not. */
const OWN = "a, button, input, select, textarea, label, summary, [contenteditable='true'], [role='button'], [role='menuitem'], [role='option']";

/** What opens over the page from a cell stands in the row, but is no part of it: a press on its words is not a press on the row. */
const OVER = "dialog, [popover]";
/** Whether the element is in something open over the page that this table holds. */
export const isOver = (target: Element, table: Element) => {
  const over = target.closest(OVER);
  return over !== null && table.contains(over);
};

/** A press on a row's room is a press on what the row opens: its link or button, else its arrow. A press on a control in
 * the row, or one that ends a selection of its words, is not. With Command, Control or the wheel's button a link opens in a new tab. */
export function pressRow(e: MouseEvent, body: HTMLElement) {
  const target = e.target;
  if (!(target instanceof Element) || !body.contains(target)) return;
  const row = target.closest("tr");
  if (!row || row.parentElement !== body || target.closest(OWN) || isOver(target, body)) return;
  const control = row.querySelector<HTMLElement>(":scope > td > .interspan-table-open") ?? row.querySelector<HTMLElement>(":scope > td > .interspan-table-lead .interspan-table-arrow");
  if (!control) return;
  const selection = getSelection();
  if (selection && !selection.isCollapsed && row.contains(selection.anchorNode)) return;
  const isAway = e.button === 1 || e.metaKey || e.ctrlKey || e.shiftKey;
  if (control instanceof HTMLAnchorElement && isAway) window.open(control.href, "_blank", "noopener");
  else if (e.button === 0 && !isAway) control.click();
}

/** The row that becomes the open one comes into view, as when the panel beside the table steps past the last one on screen.
 * Once its panel has closed it takes back a focus that went nowhere, so the keys go on from there. */
export function followCurrent(row: HTMLElement, isCurrent: boolean) {
  if (isCurrent) return row.scrollIntoView({ block: "nearest", behavior: "instant" });
  requestAnimationFrame(() => {
    if (document.activeElement !== document.body || document.querySelector(".interspan-table > tbody > [data-current]")) return;
    row.querySelector<HTMLElement>(":scope > td > .interspan-table-open")?.focus({ preventScroll: true });
  });
}

/** Up and down step between the names the rows open by, as they do in any list. */
export function stepRow(e: KeyboardEvent, body: HTMLElement) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  if (!(e.target instanceof HTMLElement) || !e.target.matches(".interspan-table-open")) return;
  const names = Array.from(body.querySelectorAll<HTMLElement>(":scope > tr > td > .interspan-table-open"));
  const next = names[names.indexOf(e.target) + (e.key === "ArrowDown" ? 1 : -1)];
  if (!next) return;
  e.preventDefault();
  next.focus();
}
