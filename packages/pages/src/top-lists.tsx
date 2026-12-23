import { useId, type CSSProperties } from "react";
import { Amount } from "./amount";
import type { ChartFormat } from "./chart-format";
import { flag } from "./flag";
import { keysOf } from "./keys";
import { Name, type NameProps } from "./name";

export type TopItem = Omit<NameProps, "wrap" | "match"> & {
  /** What it is ranked by, or its part of the whole: "12.1%". A number is written in the list's `format`. */
  value: number | string;
};

export type TopListItems = {
  /** What it lists, in a few words. */
  label: string;
  /** Most first. Left out while loading. */
  items?: readonly TopItem[];
  /** What the numbers are, which says how they are written. */
  format?: ChartFormat;
};

export type TopListsProps = {
  /** One list, or a few that belong together. One with nothing in it is left out. */
  lists: readonly TopListItems[];
  /** Each keeps its label, over a few blank lines. */
  loading?: boolean;
};

const BLANK = "\u00a0";
/** How many lines a list keeps while it loads. */
const FEW = 3;

/** One list: a label over its lines, each a name and its value. A Summary holds one too. */
export function TopList(props: TopListItems & { loading?: boolean }) {
  const id = useId();
  const items = props.loading ? Array.from({ length: FEW }, () => undefined) : (props.items ?? []);
  const keys = keysOf(items.map((item) => item?.name ?? ""));
  if (!items.length) return null;
  return (
    <div className="interspan-top-list" data-links={flag(items.some((item) => item?.href))}>
      <p id={id}>{props.label}</p>
      <ol aria-labelledby={id}>
        {items.map((item, i) => {
          if (!item) return <li key={keys[i]}><span className="interspan-top-list-value">{BLANK}</span></li>;
          const { value, ...name } = item;
          return (
            <li key={keys[i]}>
              <Name {...name} />
              <span className="interspan-top-list-value">{typeof value === "number" ? <Amount value={value} format={props.format} /> : value}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * The first few of something, most first: a short line for each, its name at the start and its value at the end. Give lists
 * that belong together as one: they stand side by side where there is room.
 */
export function TopLists(props: TopListsProps) {
  const { lists, loading } = props;
  const shown = lists.filter((list) => loading || list.items?.length);
  const keys = keysOf(shown.map((list) => list.label));
  if (!shown.length) return null;
  return (
    <div className="interspan-top-lists" style={{ "--interspan-top-lists": shown.length } as CSSProperties} aria-busy={loading || undefined}>
      {shown.map((list, i) => (
        <TopList key={keys[i]} {...list} loading={loading} />
      ))}
    </div>
  );
}
