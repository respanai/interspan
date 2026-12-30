import { createEffect, createMemo, createSignal, createUniqueId, For, onCleanup, Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
import { Portal } from "solid-js/web";
import { Button } from "./button";
import { createPlacement, floatingHost } from "./float";
import { say } from "./words";
import { readingKey } from "./tab-stops";
import { spendPress } from "./press";

/** The value is the stable reaction key. A custom emoji can supply its own mark. */
export type EmojiChoice = { emoji: string; name: string; icon?: () => JSX.Element };
export type EmojiGroup = { label: string; icon: string; items: readonly EmojiChoice[] };
export type EmojiPickerProps = {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** A mark before the words. */
  icon: JSX.Element;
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
  const id = createUniqueId();
  const [anchor, setAnchor] = createSignal<HTMLButtonElement>();
  const close = (restore: boolean) => {
    const opener = anchor();
    setAnchor(undefined);
    if (restore) opener?.focus({ preventScroll: true });
  };
  const choose = (emoji: string) => {
    if (!props.selected?.includes(emoji)) props.onSelect(emoji);
    close(true);
  };
  return (
    <>
      <Show when={props.quick?.length}>
        <span class="interspan-emoji-quick">
          <Keyed each={props.quick} by={(item) => item.name}>
            {(item) => (
              <button type="button" aria-label={item().name} aria-pressed={!!props.selected?.includes(item().emoji)} onClick={() => choose(item().emoji)}>
                {item().icon?.() ?? item().emoji}
              </button>
            )}
          </Keyed>
        </span>
      </Show>
      <Button
        size="small" variant="plain" label={props.label} icon={props.icon} aria-haspopup="dialog"
        aria-expanded={!!anchor()} aria-controls={anchor() ? id : undefined}
        onClick={(event) => {
          if (anchor()) close(true);
          else { props.onOpen?.(); setAnchor(event.currentTarget); }
        }}
      />
      <Show when={anchor()} keyed>
        {(target) => {
          const host = floatingHost(target, true);
          return (
            <Show when={host.container}>
              {(container) => (
                <Portal mount={container()}>
                  <EmojiPanel {...props} anchor={target} id={id} mode={host.mode} close={close} onSelect={choose} />
                </Portal>
              )}
            </Show>
          );
        }}
      </Show>
    </>
  );
}

/** The open choice, over whatever opened it: the picker's own button, or a Menu's. */
export function EmojiPanel(props: Omit<EmojiPickerProps, "icon" | "onOpen"> & { anchor: HTMLElement; id: string; mode?: string; close: (restore: boolean) => void }) {
  const [category, setCategory] = createSignal(0);
  const [search, setSearch] = createSignal("");
  const [panel, setPanel] = createPlacement(() => true, () => props.anchor, "top");
  const outside = (event: Event) => {
    const target = event.target as Node;
    if (panel()?.contains(target) || props.anchor.contains(target)) return;
    spendPress(event);
    props.close(false);
  };
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("focusin", outside, true);
  onCleanup(() => {
    document.removeEventListener("pointerdown", outside, true);
    document.removeEventListener("focusin", outside, true);
  });
  createEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) panel()?.focus({ preventScroll: true });
    else panel()?.querySelector("input")?.focus({ preventScroll: true });
  });
  const query = createMemo(() => search().trim().toLowerCase());
  const options = createMemo(() => {
    const text = query();
    if (text) return props.groups.flatMap(group => group.items.filter(item => item.name.toLowerCase().includes(text) || item.emoji === text));
    return (props.groups[category()]?.items ?? []).filter(item => !props.quick?.some(q => q.emoji === item.emoji));
  });
  const button = (item: EmojiChoice, index: () => number) => (
    <button type="button" tabIndex={index() === 0 ? 0 : -1} aria-label={item.name}
      aria-pressed={!!props.selected?.includes(item.emoji)} onClick={() => props.onSelect(item.emoji)}>
      {item.icon?.() ?? item.emoji}
    </button>
  );
  let grid!: HTMLDivElement;
  createEffect(() => { options(); grid.scrollTop = 0; });
  const keys: JSX.EventHandler<HTMLDivElement, KeyboardEvent> = (event) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); props.close(true); return; }
    const buttons = Array.from(grid.querySelectorAll("button"));
    if (!buttons.length) return;
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0 && event.key !== "ArrowDown") return;
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const next = ({ ArrowRight: index + 1, ArrowLeft: index - 1, ArrowDown: index < 0 ? 0 : index + columns,
      ArrowUp: index - columns, Home: 0, End: buttons.length - 1 } as Record<string, number>)[readingKey(event)];
    if (next === undefined) return;
    event.preventDefault();
    if (next < 0) event.currentTarget.querySelector("input")?.focus();
    else buttons[Math.min(next, buttons.length - 1)]?.focus();
  };
  return (
    <div ref={setPanel} popover="manual" class="interspan interspan-picker-panel interspan-emoji-panel"
      data-mode={props.mode} id={props.id} role="dialog" aria-label={props.label} tabIndex={-1} onKeyDown={keys}>
      <div class="interspan-emoji-top">
        <Show when={!query()}>
          <For each={props.quick}>{(item) => button(item, () => 0)}</For>
        </Show>
        <input aria-label={say("Search emoji")} type="search" placeholder={say("Search")} value={search()} onInput={e => setSearch(e.currentTarget.value)} />
      </div>
      <div class="interspan-emoji-tabs" role="group" aria-label={say("Categories")}>
        <For each={props.groups}>
          {(group, i) => (
            <button type="button" aria-label={group.label} aria-pressed={!query() && i() === category()}
              onClick={() => { setSearch(""); setCategory(i()); }}>{group.icon}</button>
          )}
        </For>
      </div>
      <div ref={grid} class="interspan-emoji-grid">
        <For each={options()} fallback={<span role="status">{props.groups.length ? say("No matches") : "\u00a0"}</span>}>{button}</For>
      </div>
    </div>
  );
}
