// Where comments stand: each beside its message, in a column at the end of the conversation. Plain functions, no framework,
// so every build shares them.

/** From this width of the work up, a column for comments fits beside one that is still easy to read. */
const ROOM = 880;
/** Between two messages' comments, where the first reach past the second's message. */
const GAP = 24;

/** What keeps each message's comments at its height. */
export type CommentsColumn = { element: HTMLElement; add: (comments: HTMLElement, anchor: HTMLElement) => () => void };

/** Calls back with the column while the work has room for it, and with null while it has none. Returns what stops it. */
export function openColumn(element: HTMLElement, onChange: (column: CommentsColumn | null) => void) {
  const work = element.closest<HTMLElement>("[data-interspan-canvas]");
  let stop: (() => void) | undefined;
  const close = () => {
    stop?.();
    stop = undefined;
    onChange(null);
  };
  const look = () => {
    const hasRoom = !!work && work.clientWidth >= ROOM;
    if (hasRoom === !!stop) return;
    if (!hasRoom) return close();
    const { column, end } = placeComments(element);
    stop = end;
    onChange(column);
  };
  look();
  const observer = new ResizeObserver(look);
  if (work) observer.observe(work);
  return () => {
    observer.disconnect();
    close();
  };
}

/** Puts comments at the height of their messages, and below the ones before them where those are long. */
function placeComments(element: HTMLElement) {
  const all = new Map<HTMLElement, HTMLElement>();
  const place = () => {
    const from = element.getBoundingClientRect().top;
    const found = [...all].map(([comments, anchor]) => {
      // The first message of a run starts with the name over it.
      const run = anchor.closest(".interspan-message-run");
      const head = run?.querySelector(".interspan-message-run-item") === anchor ? run : anchor;
      return { comments, isShown: anchor.getClientRects().length > 0, top: head.getBoundingClientRect().top - from, height: comments.offsetHeight };
    }).sort((a, b) => a.top - b.top);
    let end = -Infinity;
    for (const { comments, isShown, top, height } of found) {
      comments.toggleAttribute("data-away", !isShown);
      if (!isShown) continue;
      const at = Math.max(top, end + GAP);
      const style = `${at}px`;
      if (comments.style.insetBlockStart !== style) comments.style.insetBlockStart = style;
      end = at + height;
    }
  };
  const observer = new ResizeObserver(place);
  if (element.parentElement) observer.observe(element.parentElement);
  const column: CommentsColumn = {
    element,
    add(comments, anchor) {
      all.set(comments, anchor);
      observer.observe(comments);
      observer.observe(anchor);
      place();
      return () => {
        all.delete(comments);
        observer.unobserve(comments);
        observer.unobserve(anchor);
        place();
      };
    },
  };
  return { column, end: () => observer.disconnect() };
}
