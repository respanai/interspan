"use client";
import { useEffect, useId, useState, type ReactNode, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "./button";
import { floatingHost, usePlacement } from "./float";
import { say } from "./words";
import { readingKey } from "./tab-stops";
import { spendPress } from "./press";

/** The value is the stable reaction key. A custom emoji can supply its own mark. */
export type EmojiChoice = { emoji: string; name: string; icon?: () => ReactNode };
export type EmojiGroup = { label: string; icon: string; items: readonly EmojiChoice[] };
export type EmojiPickerProps = {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** A mark before the words. */
  icon: ReactNode;
  /** The groups, in order. */
  groups: readonly EmojiGroup[];
  /** The few shown first. */
  quick?: readonly EmojiChoice[];
  /** What is chosen. */
  selected?: readonly string[];
  /** Runs when it opens. */
  onOpen?: () => void;
  /** Runs with what was picked. */
  onSelect: (emoji: string) => void;
};

/** Emoji-only controls. The app supplies its supported Unicode set and accessible names. */
export function EmojiPicker(props: EmojiPickerProps) {
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const close = (restore: boolean) => {
    setAnchor(null);
    if (restore) anchor?.focus({ preventScroll: true });
  };
  const choose = (emoji: string) => {
    if (!props.selected?.includes(emoji)) props.onSelect(emoji);
    close(true);
  };
  const host = floatingHost(anchor, !!anchor);
  return <>
    {props.quick?.length ? <span className="interspan-emoji-quick">
      {props.quick.map(item => <button key={item.emoji} type="button" aria-label={item.name}
        aria-pressed={!!props.selected?.includes(item.emoji)} onClick={() => choose(item.emoji)}>{item.icon?.() ?? item.emoji}</button>)}
    </span> : null}
    <Button size="small" variant="plain" label={props.label} icon={props.icon} aria-haspopup="dialog"
      aria-expanded={!!anchor} aria-controls={anchor ? id : undefined}
      onClick={event => {
        if (anchor) close(true);
        else { props.onOpen?.(); setAnchor(event.currentTarget); }
      }} />
    {host.container && anchor && createPortal(
      <EmojiPanel {...props} anchor={anchor} id={id} mode={host.mode} close={close} onSelect={choose} />, host.container)}
  </>;
}

/** The open choice, over whatever opened it: the picker's own button, or a Menu's. */
export function EmojiPanel(props: Omit<EmojiPickerProps, "icon" | "onOpen"> & { anchor: HTMLElement; id: string; mode?: string; close: (restore: boolean) => void }) {
  const [category, setCategory] = useState(0);
  const [search, setSearch] = useState("");
  const panel = usePlacement(true, props.anchor, "top");
  useEffect(() => {
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (panel.current?.contains(target) || props.anchor.contains(target)) return;
      spendPress(event);
      props.close(false);
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside, true);
    };
  });
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) panel.current?.focus({ preventScroll: true });
    else panel.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [panel]);
  const query = search.trim().toLowerCase();
  const options = query ? props.groups.flatMap(group => group.items.filter(item =>
    item.name.toLowerCase().includes(query) || item.emoji === query)) :
    (props.groups[category]?.items ?? []).filter(item => !props.quick?.some(q => q.emoji === item.emoji));
  const button = (item: EmojiChoice, index: number) =>
    <button key={item.emoji} type="button" tabIndex={index === 0 ? 0 : -1} aria-label={item.name}
      aria-pressed={!!props.selected?.includes(item.emoji)} onClick={() => props.onSelect(item.emoji)}>{item.icon?.() ?? item.emoji}</button>;
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); props.close(true); return; }
    const target = event.target as HTMLElement;
    const grid = event.currentTarget.querySelector<HTMLElement>(".interspan-emoji-grid")!;
    const buttons = Array.from(grid.querySelectorAll("button"));
    if (!buttons.length) return;
    const index = buttons.indexOf(target as HTMLButtonElement);
    if (index < 0 && event.key !== "ArrowDown") return;
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const next = ({ ArrowRight: index + 1, ArrowLeft: index - 1, ArrowDown: index < 0 ? 0 : index + columns,
      ArrowUp: index - columns, Home: 0, End: buttons.length - 1 } as Record<string, number>)[readingKey(event)];
    if (next === undefined) return;
    event.preventDefault();
    if (next < 0) event.currentTarget.querySelector("input")?.focus();
    else buttons[Math.min(next, buttons.length - 1)]?.focus();
  };
  return <div ref={panel} popover="manual" className="interspan interspan-picker-panel interspan-emoji-panel"
    data-mode={props.mode} id={props.id} role="dialog" aria-label={props.label} tabIndex={-1} onKeyDown={keys}>
    <div className="interspan-emoji-top">
      {!query && props.quick?.map((item) => button(item, 0))}
      <input aria-label={say("Search emoji")} type="search" placeholder={say("Search")} value={search} onChange={e => setSearch(e.currentTarget.value)} />
    </div>
    <div className="interspan-emoji-tabs" role="group" aria-label={say("Categories")}>
      {props.groups.map((group, i) => <button type="button" key={group.label} aria-label={group.label}
        aria-pressed={!query && i === category} onClick={() => { setSearch(""); setCategory(i); }}>{group.icon}</button>)}
    </div>
    <div key={query || category} className="interspan-emoji-grid">
      {options.map(button)}
      {!options.length && <span role="status">{props.groups.length ? say("No matches") : "\u00a0"}</span>}
    </div>
  </div>;
}
