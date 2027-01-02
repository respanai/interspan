"use client";
import { Anchor } from "./link";
import { useFocusStop } from "./focus-stop";
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { readingKey } from "./tab-stops";
import { zoomAt } from "./zoom";
import { ScrollArea } from "./scroll-area";
import { keepInView } from "./keep-in-view";
import { keysOf } from "./keys";

/** `count`: how many things the tab holds, muted after its name. It is not part of the name, so it can change.
 * `icon` stands in place of the name, which is then read out: an emoji, a logo. */
export type TabItem = { name: string; icon?: ReactNode; count?: number; content: ReactNode };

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
  const keys = keysOf(props.tabs.map((tab) => tab.name));
  const id = useId();
  const [ownValue, setOwnValue] = useState(props.defaultValue ?? props.tabs[0]?.name);
  const value = props.value ?? ownValue;
  const found = props.tabs.findIndex((tab) => tab.name === value);
  const open = found === -1 ? 0 : found;
  // The underline slides only once the open tab changes, by a press or by the value it is given: nothing moves when the page loads.
  const [hasSwitched, setHasSwitched] = useState(false);
  const [firstOpen] = useState(open);
  const isSwitched = hasSwitched || open !== firstOpen;
  // Where the open name sits in the row, so one underline can slide sideways to it.
  const listRef = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ x: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const tab = list.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')[open];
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
    const stop = keepInView(list);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [open]);
  const choose = (i: number) => {
    const name = props.tabs[i]?.name;
    if (name === undefined) return;
    if (props.value === undefined) setOwnValue(name);
    if (name !== value) (props.onChange ?? props.onValueChange)?.(name);
    setHasSwitched(true);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVE[readingKey(e)];
    if (!move) return;
    e.preventDefault();
    const next = move(open, props.tabs.length);
    choose(next);
    e.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > [role="tab"]')[next]?.focus();
  };
  const panels = props.tabs.map((tab, i) => (
    <TabPanel key={keys[i]} id={`${id}-panel-${i}`} labelledBy={`${id}-tab-${i}`} isOpen={i === open}>
      {tab.content}
    </TabPanel>
  ));
  return (
    <div className="interspan-tabs" data-variant={props.variant} data-switched={isSwitched ? "" : undefined} data-scroll={props.scroll ? "" : undefined}>
      <div ref={listRef} className="interspan-tabs-list" role="tablist" aria-label={props.label} onKeyDown={onKeyDown}>
        {props.tabs.map((tab, i) => (
          <button
            key={keys[i]}
            className="interspan-tab"
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={i === open}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={i === open ? 0 : -1}
            title={tab.icon ? tab.name : undefined}
            onClick={() => choose(i)}
          >
            {tab.icon ? (
              <>
                <span className="interspan-tab-icon" aria-hidden="true">{tab.icon}</span>
                <span className="interspan-visually-hidden">{tab.name}</span>
              </>
            ) : tab.name}
            <TabCount count={tab.count} />
          </button>
        ))}
        {mark ? (
          <span
            className="interspan-tabs-mark"
            aria-hidden="true"
            style={{ "--interspan-tabs-x": `${mark.x}px`, "--interspan-tabs-width": `${mark.width}px` } as CSSProperties}
          />
        ) : null}
      </div>
      {props.scroll ? <ScrollArea axis="y" label={props.label}>{panels}</ScrollArea> : panels}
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
  const keys = keysOf(props.tabs.map((tab) => tab.name));
  const list = useRef<HTMLDivElement>(null);
  const { current } = props;
  useLayoutEffect(() => (list.current ? keepInView(list.current) : undefined), [current]);
  return (
    <nav className="interspan-tabs" data-variant={props.variant ?? "line"} aria-label={props.label}>
      <div ref={list} className="interspan-tabs-list">
        {props.tabs.map((tab, i) => (
          <Anchor key={keys[i]} className="interspan-tab" href={tab.href} aria-current={tab.name === current ? "page" : undefined}>
            {tab.name}
            <TabCount count={tab.count} />
          </Anchor>
        ))}
      </div>
    </nav>
  );
}

const TabCount = (props: { count?: number | string }) =>
  props.count === undefined ? null : <span className="interspan-tab-count">{props.count.toLocaleString("en-US")}</span>;

function TabPanel(props: { id: string; labelledBy: string; isOpen: boolean; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useFocusStop(panel, "panel");
  return (
    <div ref={panel} className="interspan-tab-panel" role="tabpanel" id={props.id} aria-labelledby={props.labelledBy} hidden={!props.isOpen}>
      {props.children}
    </div>
  );
}
