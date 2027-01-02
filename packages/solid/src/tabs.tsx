import { createEffect, createMemo, createSignal, createUniqueId, on, onCleanup, Show, untrack, type JSX } from "solid-js";
import { Anchor } from "./link";
import { keepInView } from "./keep-in-view";
import { Keyed, lasting } from "./keyed";
import { focusStop } from "./focus-stop";
import { readingKey } from "./tab-stops";
import { zoomAt } from "./zoom";
import { ScrollArea } from "./scroll-area";

/** `count`: how many things the tab holds, muted after its name. It is not part of the name, so it can change.
 * `icon` stands in place of the name, which is then read out: an emoji, a logo. */
export type TabItem = {
  name: string;
  icon?: JSX.Element;
  count?: number;
  /** As a function, `() => <Field />`, it is drawn once and kept when the list is given again with new data. */
  content: JSX.Element | (() => JSX.Element);
};

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/** Which tab is open, by its name. Leave both out and the first tab opens; give `value` and `onChange` to hold it yourself. */
type TabsState =
  | ({
    /** The name of the open tab, when the page owns it. */
    value?: undefined;
    /** What it starts with, when it keeps its own. */
    defaultValue?: string;
  } & Partial<TabsChange>)
  | ({
    /** The name of the open tab, when the page owns it. */
    value: string;
    /** What it starts with, when it keeps its own. */
    defaultValue?: undefined;
  } & TabsChange);
/** Runs with the name of the tab that opens. */
type TabsChange =
  | {
    /** Runs with the new value. */
    onChange: (name: string) => void;
    onValueChange?: never;
  }
  | {
    onChange?: never;
    /** @deprecated Use `onChange`. */
    onValueChange: (name: string) => void;
  };

/**
 * Views of one thing, one open at a time. Arrow keys, Home and End move between the names.
 * line: names over a hairline, the open one underlined. For parts of a page.
 * switch: names alone, the open one in ink. For views of one thing, such as a preview and its code.
 * Tabs are told apart by name, so names must differ. An open panel of plain text takes focus with Tab, so it can be read and
 * scrolled from the keyboard; a panel holding a field, a button or a link is no stop of its own.
 */
export type TabsProps = {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** How it looks. See the note over the component. */
  variant: "line" | "switch";
  /** The tabs, in order, each with a name of its own. */
  tabs: TabItem[];
  /** The names hold still and the open panel scrolls under them. For tabs in a box of fixed or capped height: a dialog, a panel. */
  scroll?: boolean;
} & TabsState;

export function Tabs(props: TabsProps) {
  const id = createUniqueId();
  // Read once per change: each read of a prop written inline makes its panels again.
  const tabs = createMemo(() => props.tabs);
  const [ownValue, setOwnValue] = createSignal(untrack(() => props.defaultValue ?? tabs()[0]?.name));
  const value = () => props.value ?? ownValue();
  const open = () => {
    const found = tabs().findIndex((tab) => tab.name === value());
    return found === -1 ? 0 : found;
  };
  // The underline slides only once the open tab changes, by a press or by the value it is given: nothing moves when the page loads.
  const [hasSwitched, setHasSwitched] = createSignal(false);
  const firstOpen = untrack(open);
  const isSwitched = () => hasSwitched() || open() !== firstOpen;
  // Where the open name sits in the row, so one underline can slide sideways to it.
  let list!: HTMLDivElement;
  const [mark, setMark] = createSignal<{ x: number; width: number } | null>(null);
  createEffect(
    on(open, (at) => {
      const measure = () => {
        const tab = list.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')[at];
        if (!tab) return;
        const from = list.getBoundingClientRect();
        const box = tab.getBoundingClientRect();
        const zoom = zoomAt(list);
        setMark({ x: (box.left - from.left) / zoom + list.scrollLeft, width: box.width / zoom });
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(list);
      list.querySelectorAll(':scope > [role="tab"]').forEach((tab) => observer.observe(tab));
      onCleanup(() => observer.disconnect());
      onCleanup(keepInView(list));
    }),
  );
  const choose = (i: number) => {
    const name = tabs()[i]?.name;
    if (name === undefined) return;
    if (props.value === undefined) setOwnValue(name);
    if (name !== value()) (props.onChange ?? props.onValueChange)?.(name);
    setHasSwitched(true);
  };
  const onKeyDown = (e: KeyboardEvent & { currentTarget: HTMLDivElement }) => {
    const move = MOVE[readingKey(e)];
    if (!move) return;
    e.preventDefault();
    const next = move(open(), tabs().length);
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')[next]?.focus();
  };
  const Panels = () => (
    <Keyed each={tabs()} by={(tab) => tab.name}>
      {(tab, i) => (
        <TabPanel id={`${id}-panel-${i()}`} labelledBy={`${id}-tab-${i()}`} isOpen={i() === open()}>
          {lasting(() => tab().content)()}
        </TabPanel>
      )}
    </Keyed>
  );
  return (
    <div class="interspan-tabs" data-variant={props.variant} data-switched={isSwitched() ? "" : undefined} data-scroll={props.scroll ? "" : undefined}>
      <div ref={list} class="interspan-tabs-list" role="tablist" aria-label={props.label} onKeyDown={onKeyDown}>
        <Keyed each={tabs()} by={(tab) => tab.name}>
          {(tab, i) => (
            <button
              class="interspan-tab"
              type="button"
              role="tab"
              id={`${id}-tab-${i()}`}
              aria-selected={i() === open()}
              aria-controls={`${id}-panel-${i()}`}
              tabIndex={i() === open() ? 0 : -1}
              title={tab().icon ? tab().name : undefined}
              onClick={() => choose(i())}
            >
              <Show when={tab().icon} fallback={tab().name}>
                <span class="interspan-tab-icon" aria-hidden="true">{tab().icon}</span>
                <span class="interspan-visually-hidden">{tab().name}</span>
              </Show>
              <TabCount count={tab().count} />
            </button>
          )}
        </Keyed>
        <Show when={mark()}>
          {(m) => (
            <span
              class="interspan-tabs-mark"
              aria-hidden="true"
              style={{ "--interspan-tabs-x": `${m().x}px`, "--interspan-tabs-width": `${m().width}px` }}
            />
          )}
        </Show>
      </div>
      <Show when={props.scroll} fallback={<Panels />}>
        <ScrollArea axis="y" label={props.label}>
          <Panels />
        </ScrollArea>
      </Show>
    </div>
  );
}

/** One view with an address of its own. `count` as in Tabs, or words where only part is known: "98+". */
export type TabLink = { name: string; href: string; count?: number | string };

/**
 * Tabs whose views are pages: real links, so each has an address, opens in a new tab and comes back with Back. The page
 * under them draws the view itself. `current` is the name of the open one, or of the one being opened, so a press answers
 * at once. A row wider than its place scrolls, with the open name in view.
 */
export function TabLinks(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** line when left out. switch: names alone, the open one in ink, for an app's bar where a rule would cut the page. */
  variant?: "line" | "switch";
  /** The tabs, in order, each with a name of its own. */
  tabs: TabLink[];
  /** The name of the open tab. */
  current: string;
}) {
  let list!: HTMLDivElement;
  createEffect(on(() => props.current, () => onCleanup(keepInView(list))));
  return (
    <nav class="interspan-tabs" data-variant={props.variant ?? "line"} aria-label={props.label}>
      <div ref={list} class="interspan-tabs-list">
        <Keyed each={props.tabs} by={(tab) => tab.name}>
          {(tab) => (
            <Anchor class="interspan-tab" href={tab().href} aria-current={tab().name === props.current ? "page" : undefined}>
              {tab().name}
              <TabCount count={tab().count} />
            </Anchor>
          )}
        </Keyed>
      </div>
    </nav>
  );
}

const TabCount = (props: { count?: number | string }) => (
  <Show when={props.count !== undefined}>
    <span class="interspan-tab-count">{props.count?.toLocaleString("en-US")}</span>
  </Show>
);

function TabPanel(props: { id: string; labelledBy: string; isOpen: boolean; children: JSX.Element }) {
  let panel!: HTMLDivElement;
  focusStop(() => panel, "panel");
  return (
    <div ref={panel} class="interspan-tab-panel" role="tabpanel" id={props.id} aria-labelledby={props.labelledBy} hidden={!props.isOpen}>
      {props.children}
    </div>
  );
}
