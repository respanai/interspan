import { createUniqueId, Show, splitProps } from "solid-js";
import { Amount } from "./amount";
import type { ChartFormat } from "./chart-format";
import { flag } from "./flag";
import { Keyed } from "./keyed";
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
  const id = createUniqueId();
  const items = (): readonly (TopItem | undefined)[] => (props.loading ? Array.from({ length: FEW }, () => undefined) : (props.items ?? []));
  const Line = (item: TopItem) => {
    const [own, name] = splitProps(item, ["value"]);
    return (
      <>
        <Name {...name} />
        <span class="interspan-top-list-value">{typeof own.value === "number" ? <Amount value={own.value} format={props.format} /> : own.value}</span>
      </>
    );
  };
  return (
    <Show when={items().length}>
      <div class="interspan-top-list" data-links={flag(items().some((item) => item?.href))}>
        <p id={id}>{props.label}</p>
        <ol aria-labelledby={id}>
          <Keyed each={items()} by={(item) => item?.name ?? ""}>
            {(item) => (
              <li>
                <Show when={item()} fallback={<span class="interspan-top-list-value">{BLANK}</span>}>
                  {(known) => <Line {...known()} />}
                </Show>
              </li>
            )}
          </Keyed>
        </ol>
      </div>
    </Show>
  );
}

/**
 * The first few of something, most first: a short line for each, its name at the start and its value at the end. Give lists
 * that belong together as one: they stand side by side where there is room.
 */
export function TopLists(props: TopListsProps) {
  const shown = () => props.lists.filter((list) => props.loading || list.items?.length);
  return (
    <Show when={shown().length}>
      <div class="interspan-top-lists" style={{ "--interspan-top-lists": shown().length }} aria-busy={props.loading || undefined}>
        <Keyed each={shown()} by={(list) => list.label}>
          {(list) => <TopList {...list()} loading={props.loading} />}
        </Keyed>
      </div>
    </Show>
  );
}
