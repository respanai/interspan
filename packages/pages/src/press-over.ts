// What opens a card when it is pressed: a thing of any kind, or the parts of something another component draws. For every framework.

/** The parts that open it, and the one of them that takes the keyboard's focus, each a selector. */
export type PressParts = { over: string; focus: string };
/** What answers a press itself. */
const OWN = "a, button, input, select, textarea, label, summary, [role='button'], [role='link'], [role='option'], [role^='menuitem']";

/** What is under what opens it: a link or a button in it, else the thing itself. */
export function openerOf(anchor: Element, parts?: PressParts): HTMLElement | null {
  if (parts) return anchor.querySelector<HTMLElement>(parts.focus);
  const thing = anchor.firstElementChild;
  return thing?.matches(OWN) ? (thing as HTMLElement) : (thing?.querySelector<HTMLElement>(OWN) ?? (thing as HTMLElement | null));
}

/** A link or a button around it has the press, and no card opens. */
const isTaken = (anchor: Element, parts?: PressParts) => !parts && anchor.parentElement?.closest(OWN) != null;

/** What opens it says so to a screen reader, and a thing that is no link or button becomes one. Gives back how to take that off. */
export function dressOpener(anchor: Element, isOpen: boolean, label: string, parts?: PressParts): (() => void) | undefined {
  const opener = openerOf(anchor, parts);
  if (!opener || isTaken(anchor, parts)) return;
  const isHidden = opener.childElementCount > 0 && Array.from(opener.children).every((child) => child.getAttribute("aria-hidden") === "true");
  const marks: Record<string, string> = {
    "aria-haspopup": "dialog",
    "aria-expanded": String(isOpen),
    ...(opener.matches("a, button") ? {} : { role: "button", tabindex: "0", ...(isHidden ? { "aria-label": label } : {}) }),
  };
  for (const [name, value] of Object.entries(marks)) opener.setAttribute(name, value);
  const pressed = parts ? Array.from(anchor.querySelectorAll(parts.over)) : [opener];
  for (const el of pressed) el.setAttribute("data-press-card", "");
  return () => {
    // It is dressed again after each change, and what has the focus would lose it without its tabindex in between.
    for (const name of Object.keys(marks)) if (name !== "tabindex" || opener !== document.activeElement) opener.removeAttribute(name);
    for (const el of pressed) el.removeAttribute("data-press-card");
  };
}

/** Runs `toggle` on a press. It comes before a link in it, which still opens in a new tab as links do: with Command, Control or Shift. */
export function onPressOver(anchor: HTMLElement, toggle: () => void, parts?: PressParts): () => void {
  const onClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || isTaken(anchor, parts)) return;
    if (parts && !(e.target instanceof Element && e.target.closest(parts.over))) return;
    e.preventDefault();
    e.stopPropagation();
    toggle();
  };
  const onKey = (e: KeyboardEvent) => {
    const opener = openerOf(anchor, parts);
    if ((e.key !== "Enter" && e.key !== " ") || e.target !== opener || opener?.matches("a, button") || isTaken(anchor, parts)) return;
    e.preventDefault();
    e.stopPropagation();
    toggle();
  };
  anchor.addEventListener("click", onClick, true);
  anchor.addEventListener("keydown", onKey);
  return () => {
    anchor.removeEventListener("click", onClick, true);
    anchor.removeEventListener("keydown", onKey);
  };
}
