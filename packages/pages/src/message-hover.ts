// A message's actions under a pointer: its whole line fills, and they stand on that line. For every framework.
import { fillMessage, messageAt, scrollsIn } from "./long-press";

const RUN = ".interspan-message-run";
const BAR = ".interspan-message-run-actions";
/** Where comments stand beside the messages, the room past the column is theirs. */
const COMMENTS = ".interspan-message-comments-column[data-on]";
/** What is in a message beside its words, and may not lie under the actions either. */
const THINGS = "img, video, iframe, canvas, svg, pre, table, button, a";
/** Between the actions and what they stand beside. */
const GAP = 8;
/** The top of what scrolls fades out: no action stands in that. */
const FADE = 24;
/** A line's leading, where the actions may reach. */
const LEADING = 3;
/** The lines of a long message that are tried for room. */
const LINES = 40;

type Box = { left: number; right: number; top: number; bottom: number };
type Shown = { item: HTMLElement; run: HTMLElement; bar: HTMLElement; view: Element | null; unfill: () => void };
let shown: Shown | undefined;
let pointer: { x: number; y: number } | undefined;
let users = 0;

const isOpen = (bar: Element) => bar.querySelector('[aria-expanded="true"]') !== null;

/** Where words and things lie in `parts`, from the top, as far as `LINES` lines and the last ones. */
function takenIn(parts: Element[]): Box[] {
  const range = document.createRange();
  return parts.flatMap((part) => {
    const found: Box[] = [...part.querySelectorAll(THINGS)].map((el) => el.getBoundingClientRect());
    const words = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
    for (let node = words.nextNode(); node; node = words.nextNode()) {
      if (!node.nodeValue?.trim() || node.parentElement?.closest(".interspan-visually-hidden")) continue;
      range.selectNodeContents(node);
      found.push(...range.getClientRects());
    }
    return found.filter((box) => box.right > box.left && box.bottom > box.top);
  });
}

/** Sets the actions where they cover nothing: past the end of the column, the same place for every message. Where a narrow canvas has
 * no room there, before a bubble, or else at the end of the first line of the message that leaves them room. */
function place({ item, run, bar, view }: Shown): void {
  const own = item.getBoundingClientRect(), column = run.getBoundingClientRect();
  const window = { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, seen = view?.getBoundingClientRect() ?? window;
  const comments = view?.querySelector(COMMENTS)?.getBoundingClientRect(), room = Math.min(seen.right, comments?.left ?? Infinity);
  const width = bar.offsetWidth, height = bar.offsetHeight;
  const body = item.querySelector(":scope > .interspan-message-run-body") ?? item, foot = item.querySelector(":scope > .interspan-message-run-foot");
  const head = messageAt(run, column.top) === item ? run.querySelector(".interspan-message-run-head") : null;
  const first = (head?.textContent ? takenIn([head]) : takenIn([body])).sort((a, b) => a.top - b.top)[0] ?? own;
  // A picture's line is its top.
  const line = (box: Box) => box.bottom - box.top > height * 1.5 ? box.top + height / 2 : (box.top + box.bottom) / 2;
  const isIn = (middle: number) => Math.min(Math.max(middle, seen.top + FADE + height / 2), Math.max(own.bottom - height / 2, line(first)));
  let middle = isIn(line(first)), left = column.right + GAP;
  if (left + width + GAP > room) {
    const isBubble = run.dataset.variant === "bubble", box = body.getBoundingClientRect(), before = Math.max(seen.left, box.left - GAP - width);
    const atBubble = isIn(Math.max(box.top + height / 2, line(takenIn([body])[0] ?? box)));
    if (isBubble && before + width + GAP / 2 <= box.left) [middle, left] = [atBubble, before];
    else {
      const end = Math.min(room - GAP / 2, column.right + GAP), taken = takenIn([head, body, foot].filter((part) => part !== null));
      const isFree = (at: number, from: number) => !taken.some((box) =>
        box.right > from - GAP / 2 && box.left < from + width && box.bottom - LEADING > at - height / 2 && box.top + LEADING < at + height / 2);
      const lines = [...new Set(taken.map((box) => Math.round(line(box))))].filter((at) => isIn(at) === at).sort((a, b) => a - b);
      const near = [...lines.slice(0, LINES), ...lines.slice(LINES).slice(-4)];
      // Under a bubble its time stands at the end, and the room is before that.
      const under = foot && isBubble ? Math.min(...takenIn([foot]).map((box) => box.left)) - GAP - width : undefined;
      const free = near.find((at) => isFree(at, end - width));
      if (foot && under !== undefined && under >= seen.left) [middle, left] = [line(foot.getBoundingClientRect()), under];
      else if (free !== undefined) [middle, left] = [free, end - width];
      else [middle, left] = [isIn(own.top), end - width];
    }
  }
  item.style.setProperty("--interspan-message-bar-top", `${middle - height / 2 - own.top}px`);
  item.style.setProperty("--interspan-message-bar-left", `${left - own.left}px`);
}

function hide(): void {
  shown?.unfill();
  shown?.item.removeAttribute("data-shown");
  shown = undefined;
}

function show(item: HTMLElement): void {
  // A message on its own has no run, and is its own line.
  const run = item.closest<HTMLElement>(RUN) ?? item, bar = item.querySelector<HTMLElement>(`:scope > ${BAR}`);
  if (shown?.item === item) return;
  hide();
  if (!bar) return;
  shown = { item, run, bar, view: scrollsIn(run), unfill: fillMessage(item, "data-hovered") };
  place(shown);
  item.toggleAttribute("data-shown", true);
}

/** The message that `target`, at this height, belongs to. */
function messageOf(target: EventTarget | null, y: number): HTMLElement | undefined {
  const at = target instanceof Element ? target : null, run = at?.closest(RUN);
  const item = at?.closest(BAR)?.parentElement ?? (run ? messageAt(run, y) : at?.closest("[data-floating-actions]"));
  return item instanceof HTMLElement && item.hasAttribute("data-floating-actions") ? item : undefined;
}

const isPointing = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

function onPointer(e: PointerEvent): void {
  if (e.pointerType === "touch" || !isPointing()) return;
  pointer = { x: e.clientX, y: e.clientY };
  // A menu that is open belongs to its message until it closes.
  if (shown && shown.item.isConnected && isOpen(shown.bar)) return;
  const item = messageOf(e.target, e.clientY);
  if (item) show(item);
  else hide();
}

function onFocus(e: FocusEvent): void {
  const bar = e.target instanceof Element && isPointing() ? e.target.closest(BAR) : null;
  if (bar?.parentElement?.hasAttribute("data-floating-actions") && (e.target as Element).matches(":focus-visible")) show(bar.parentElement);
}

function onBlur(e: FocusEvent): void {
  if (shown && e.target instanceof Node && shown.bar.contains(e.target) && !(e.relatedTarget instanceof Node && shown.bar.contains(e.relatedTarget)) && !isOpen(shown.bar) && !shown.run.matches(":hover")) hide();
}

const onLeave = () => {
  if (shown && !isOpen(shown.bar)) hide();
};

/** What scrolls under a pointer at rest brings another message to it. */
function onScroll(): void {
  if (!shown) return;
  if (isOpen(shown.bar) || !pointer || !shown.run.matches(":hover")) return place(shown);
  const item = messageOf(document.elementFromPoint(pointer.x, pointer.y), pointer.y);
  if (item === shown.item) place(shown);
  else if (item) show(item);
  else hide();
}

/** Shows a message's actions as a pointer comes over its line, while anyone asks for it. Gives back what ends that. */
export function watchMessages(): () => void {
  if (users++ === 0) {
    addEventListener("pointermove", onPointer);
    addEventListener("pointerover", onPointer);
    document.documentElement.addEventListener("pointerleave", onLeave);
    addEventListener("focusin", onFocus);
    addEventListener("focusout", onBlur);
    addEventListener("scroll", onScroll, { capture: true, passive: true });
  }
  return () => {
    if (shown && !shown.item.isConnected) hide();
    if (--users > 0) return;
    hide();
    removeEventListener("pointermove", onPointer);
    removeEventListener("pointerover", onPointer);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    removeEventListener("focusin", onFocus);
    removeEventListener("focusout", onBlur);
    removeEventListener("scroll", onScroll, { capture: true });
  };
}
