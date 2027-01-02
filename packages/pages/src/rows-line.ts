const WIDTH = "--interspan-rows-people";
/** The lists that show faces: how wide the widest end of each is by itself, and how each is measured again. */
const lists = new Map<HTMLElement, { own: number; measure: () => void }>();
const pageOf = (list: HTMLElement) => list.closest("main, dialog");
const widestFor = (ul: HTMLElement) => `${Math.max(0, ...[...lists].filter(([list]) => pageOf(list) === pageOf(ul)).map(([, { own }]) => own))}px`;

/** Every list off the line measures itself again, and so takes it. */
function moveOthers() {
  for (const [list, { measure }] of [...lists]) if (list.isConnected && list.style.getPropertyValue(WIDTH) !== widestFor(list)) measure();
}

/** Faces start on one line down the page, whatever stands after them: the widest end of all its lists gives every row with faces its width. */
export function lineUpFaces(ul: HTMLElement, measure: () => void) {
  ul.style.removeProperty(WIDTH);
  const own = Math.ceil(Math.max(0, ...Array.from(ul.querySelectorAll(".interspan-rows-end:has(> .interspan-avatar-stack)"), (end) => end.getBoundingClientRect().width)));
  if (own) {
    lists.set(ul, { own, measure });
    ul.style.setProperty(WIDTH, widestFor(ul));
  } else lists.delete(ul);
  moveOthers();
}

/** The list is gone, and the line no longer waits for it. */
export function leaveFaces(ul: HTMLElement) {
  if (lists.delete(ul)) moveOthers();
}
