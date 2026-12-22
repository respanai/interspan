import { createEffect, createMemo, createSignal, createUniqueId, For, on, onCleanup, Show, untrack, type JSX } from "solid-js";
import { focusStop } from "./focus-stop";
import { zoomAt } from "./zoom";
import { ScrollArea } from "./scroll-area";

/** `count`: how many things the tab holds, muted after its name. It is not part of the name, so it can change. */
export type TabItem = { name: string; count?: number; content: JSX.Element };

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowRight: (at, count) => (at + 1) % count,
  ArrowLeft: (at, count) => (at - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/** Which tab is open, by its name. Leave both out and the first tab opens; give `value` and `onChange` to hold it yourself. */
type TabsState =
  | ({ value?: undefined; defaultValue?: string } & Partial<TabsChange>)
  | ({ value: string; defaultValue?: undefined } & TabsChange);
/** Runs with the name of the tab that opens. */
type TabsChange =
  | { onChange: (name: string) => void; onValueChange?: never }
  | { onChange?: never; /** @deprecated Use `onChange`. */ onValueChange: (name: string) => void };

/**
 * Views of one thing, one open at a time. Arrow keys, Home and End move between the names.
 * line: names over a hairline, the open one underlined. For parts of a page.
 * switch: names alone, the open one in ink. For views of one thing, such as a preview and its code.
 * Tabs are told apart by name, so names must differ. An open panel of plain text takes focus with Tab, so it can be read and
 * scrolled from the keyboard; a panel holding a field, a button or a link is no stop of its own.
 */
export type TabsProps = {
  label: string;
  variant: "line" | "switch";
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
    const move = MOVE[e.key];
    if (!move) return;
    e.preventDefault();
    const next = move(open(), tabs().length);
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')[next]?.focus();
  };
  const Panels = () => (
    <For each={tabs()}>
      {(tab, i) => (
        <TabPanel id={`${id}-panel-${i()}`} labelledBy={`${id}-tab-${i()}`} isOpen={i() === open()}>
          {tab.content}
        </TabPanel>
      )}
    </For>
  );
  return (
    <div class="interspan-tabs" data-variant={props.variant} data-switched={isSwitched() ? "" : undefined} data-scroll={props.scroll ? "" : undefined}>
      <div ref={list} class="interspan-tabs-list" role="tablist" aria-label={props.label} onKeyDown={onKeyDown}>
        <For each={tabs()}>
          {(tab, i) => (
            <button
              class="interspan-tab"
              type="button"
              role="tab"
              id={`${id}-tab-${i()}`}
              aria-selected={i() === open()}
              aria-controls={`${id}-panel-${i()}`}
              tabIndex={i() === open() ? 0 : -1}
              onClick={() => choose(i())}
            >
              {tab.name}
              <TabCount count={tab.count} />
            </button>
          )}
        </For>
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
  label: string;
  /** line when left out. switch: names alone, the open one in ink, for an app's bar where a rule would cut the page. */
  variant?: "line" | "switch";
  tabs: TabLink[];
  current: string;
}) {
  let list!: HTMLDivElement;
  createEffect(on(() => props.current, () => keepInView(list)));
  return (
    <nav class="interspan-tabs" data-variant={props.variant ?? "line"} aria-label={props.label}>
      <div ref={list} class="interspan-tabs-list">
        <For each={props.tabs}>
          {(tab) => (
            <a class="interspan-tab" href={tab.href} aria-current={tab.name === props.current ? "page" : undefined}>
              {tab.name}
              <TabCount count={tab.count} />
            </a>
          )}
        </For>
      </div>
    </nav>
  );
}

/** Scrolls the row, never the page, until the open name shows whole. */
function keepInView(list: HTMLElement) {
  const open = list.querySelector('[aria-current="page"]');
  if (!open) return;
  const row = list.getBoundingClientRect();
  const box = open.getBoundingClientRect();
  if (box.left < row.left || box.right > row.right) list.scrollLeft += (box.left - row.left - (row.width - box.width) / 2) / zoomAt(list);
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
