import { createEffect, createSignal, createUniqueId, onCleanup, onMount, Show, type JSX } from "solid-js";
import { PopoverPanel } from "./popover-panel";
import { dressOpener, onPressOver, openerOf, type PressParts } from "./press-over";

/**
 * A card that opens under a thing when it is pressed: a person's name or picture, and who they are. It opens on nothing else, so a
 * pointer that passes over a page of names opens none. A link in it opens the card too, and still opens in a new tab as links do.
 * Inside a link or a button, that has the press. Escape, a press elsewhere and a link in the card close it.
 */
export function PressCard(props: {
  /** What the card is about, read out as it opens. */
  label: string;
  /** The card: a ProfileCard. It is made as it opens. */
  card: JSX.Element;
  /** What opens it. It takes no box of its own. */
  children: JSX.Element;
}) {
  let anchor!: HTMLSpanElement;
  return (
    <>
      <span class="interspan-floating-anchor" ref={anchor}>
        {props.children}
      </span>
      <Pressed anchor={() => anchor} label={props.label}>
        {props.card}
      </Pressed>
    </>
  );
}

/** A PressCard for parts that another component draws. It draws nothing itself: put last inside the element that holds them, it
 * opens on a press on any of them (`over`) and stands by the first. `focus` is the one the keyboard opens it from. */
export function PartPressCard(props: PressParts & { label: string; children: JSX.Element }) {
  let mark!: HTMLSpanElement;
  return (
    <>
      <span ref={mark} hidden />
      <Pressed anchor={() => mark.parentElement} label={props.label} parts={{ over: props.over, focus: props.focus }}>
        {props.children}
      </Pressed>
    </>
  );
}

function Pressed(props: { anchor: () => HTMLElement | null; label: string; parts?: PressParts; children: JSX.Element }) {
  const id = createUniqueId();
  const parts = props.parts;
  const [anchor, setAnchor] = createSignal<HTMLElement>();
  const [isOpen, setIsOpen] = createSignal(false);
  onMount(() => {
    const el = props.anchor();
    if (!el) return;
    setAnchor(el);
    onCleanup(onPressOver(el, () => setIsOpen((was) => !was), parts));
  });
  createEffect(() => {
    const el = anchor();
    const undress = el && dressOpener(el, isOpen(), props.label, parts);
    if (undress) onCleanup(undress);
  });
  const isOpener = (target: Node) => (parts ? target instanceof Element && anchor()?.contains(target) === true && target.closest(parts.over) !== null : anchor()?.contains(target) === true);
  const opened = () => {
    const el = isOpen() && anchor();
    const trigger = el && openerOf(el, parts);
    return el && trigger ? { trigger, by: (parts ? el.querySelector(parts.over) : el.firstElementChild) ?? trigger } : undefined;
  };
  return (
    <Show when={opened()} keyed>
      {(at) => (
        <PopoverPanel id={id} trigger={at.trigger} name={props.label} onClose={() => setIsOpen(false)} card={{ by: at.by, isOpener }}>
          {props.children}
        </PopoverPanel>
      )}
    </Show>
  );
}
