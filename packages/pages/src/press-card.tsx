"use client";
import { useCallback, useEffect, useId, useMemo, useState, type ReactNode } from "react";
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
  card: ReactNode;
  /** What opens it. It takes no box of its own. */
  children: ReactNode;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <span className="interspan-floating-anchor" ref={setAnchor}>
        {props.children}
      </span>
      <Pressed anchor={anchor} label={props.label}>
        {props.card}
      </Pressed>
    </>
  );
}

/** A PressCard for parts that another component draws. It draws nothing itself: put last inside the element that holds them, it
 * opens on a press on any of them (`over`) and stands by the first. `focus` is the one the keyboard opens it from. */
export function PartPressCard(props: PressParts & { label: string; children: ReactNode }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const mark = useCallback((el: HTMLElement | null) => setAnchor(el?.parentElement ?? null), []);
  const { over, focus } = props;
  const parts = useMemo(() => ({ over, focus }), [over, focus]);
  return (
    <>
      <span ref={mark} hidden />
      <Pressed anchor={anchor} label={props.label} parts={parts}>
        {props.children}
      </Pressed>
    </>
  );
}

function Pressed(props: { anchor: HTMLElement | null; label: string; parts?: PressParts; children: ReactNode }) {
  const { anchor, label, parts } = props;
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  useEffect(() => (anchor ? onPressOver(anchor, () => setIsOpen((was) => !was), parts) : undefined), [anchor, parts]);
  // Again after each change, as what is inside may be another thing by now.
  useEffect(() => (anchor ? dressOpener(anchor, isOpen, label, parts) : undefined));
  const isOpener = useCallback((target: Node) => (parts ? target instanceof Element && anchor?.contains(target) === true && target.closest(parts.over) !== null : anchor?.contains(target) === true), [anchor, parts]);
  const trigger = isOpen && anchor ? openerOf(anchor, parts) : null;
  if (!anchor || !trigger) return null;
  const by = (parts ? anchor.querySelector(parts.over) : anchor.firstElementChild) ?? trigger;
  return (
    <PopoverPanel id={id} trigger={trigger} name={label} onClose={close} card={{ by, isOpener }}>
      {props.children}
    </PopoverPanel>
  );
}
