import { createSignal, For, onMount, onCleanup, Show, type JSX } from "solid-js";
import { Button } from "./button";
import { flag } from "./flag";
import { ScrollThumb } from "./scroll-thumb";
import { Tooltip } from "./tooltip";

/** Which rows are shown, "1–50 of 1,204", and the steps to the pages either side. */
export type TablePaging = { range: string; onNewer?: () => void; onOlder?: () => void };

/** The column the rows are sorted by, counted from 0, and which way. */
export type TableSort = { column: number; direction: "ascending" | "descending" };

/** What the body says when there are no rows to show: none match, or they failed to load (with Retry when it can be tried again). */
export type TableState = { kind: "empty"; message: string } | { kind: "error"; message: string; retry?: () => void };

export type TableColumn = {
  /** Empty for a column of actions: it is read out as Actions. */
  name: string;
  /** The name is read out but not shown, over a column of buttons or marks that says what it is itself: "Actions". */
  hideName?: boolean;
  /** end for numbers, so their digits line up. */
  align?: "start" | "end";
  tone?: "primary" | "secondary";
  /** With narrow: never wraps, at any width (tokens, values). The table then sizes its columns by what they hold. */
  nowrap?: boolean;
  /** On a phone the column stands under the rest of its row, as wide as the table: the long words of a reference (a prop's
   * use), which a column of their own would break every few letters. */
  under?: boolean;
  /** A few words on what the column holds ("Price per million input tokens"), in a tooltip on its name. */
  hint?: string;
  /** On a phone the column stands under the first, quieter, in the same row, so the table fits the window. */
  fold?: boolean;
  /** Its name is a button that sorts the rows by it, through the table's onSort. */
  sortable?: boolean;
} & (
  | {
      /** A mark or a few words: the column is 104 wide, and longer words wrap inside it. */
      narrow?: boolean;
      wide?: never;
    }
  | {
      /** The column takes what is left (a catalog's names); the other columns of words keep the first column's width. */
      wide?: boolean;
      narrow?: never;
    }
);

/**
 * Rows on hairlines. The columns decide the shape: each row gives one cell per column, in order.
 * caption: what the table holds, shown above it. Without one, give `label`, so a screen reader can name the table.
 * header: false hides the row of column names, for a list of names and scores. A screen reader still reads them.
 * paging: a long table shown a page at a time. Under it, on its own line, which rows these are and Newer and Older.
 * Leave out onNewer on the first page and onOlder on the last: that button is hidden and keeps its room.
 * pin: the column that stays in view while a table too wide for the window swipes sideways: first for the names, last for
 * the figure the rows add up to (Amount).
 * sort and onSort: the page sorts the rows. A sortable column's name calls onSort with the sort it asks for: the other way
 * on the sorted column, else ascending. A mark beside the sorted column's name shows which way.
 * state: in place of the rows, one line that says why there are none, and Retry after a failure.
 * loading: rows are on their way. With rows, they go faint and keep their place; without, the body is blank at the
 * state line's height, so nothing jumps when the rows or the state arrive.
 */
export function Table(props: {
  columns: TableColumn[];
  rows: JSX.Element[][];
  caption?: string;
  label?: string;
  header?: boolean;
  paging?: TablePaging;
  pin?: "first" | "last";
  sort?: TableSort;
  onSort?: (sort: TableSort) => void;
  state?: TableState;
  loading?: boolean;
}) {
  // An element stands in one place at a time, so a folded cell's words move to the first column on a phone and back.
  const [isPhone, setIsPhone] = createSignal(false);
  onMount(() => {
    if (!props.columns.some((c) => c.fold)) return;
    const phone = window.matchMedia("(max-width: 639px)");
    const read = () => setIsPhone(phone.matches);
    read();
    phone.addEventListener("change", read);
    onCleanup(() => phone.removeEventListener("change", read));
  });
  const folded = () => (isPhone() ? props.columns.flatMap((c, j) => (c.fold && j > 0 ? [j] : [])) : []);
  const isBlank = () => props.loading === true && (props.state !== undefined || props.rows.length === 0);
  const state = () => (isBlank() ? undefined : props.state);
  const directionOf = (j: number) => (props.sort?.column === j ? props.sort.direction : undefined);
  const isSortable = (c: TableColumn) => c.sortable === true && props.onSort !== undefined;
  const retry = () => {
    const s = state();
    return s?.kind === "error" ? s.retry : undefined;
  };
  const nameOf = (c: TableColumn, j: () => number) => {
    const name = () =>
      isSortable(c) ? (
        <button
          type="button"
          class="interspan-table-sort"
          data-hint={flag(c.hint !== undefined)}
          data-direction={directionOf(j())}
          onClick={() => props.onSort?.({ column: j(), direction: directionOf(j()) === "ascending" ? "descending" : "ascending" })}
        >
          {c.name}
        </button>
      ) : c.hint !== undefined ? (
        // Focusable, so the hint opens from the keyboard too.
        <span data-hint="" tabIndex={0}>
          {c.name}
        </span>
      ) : (
        c.name
      );
    return (
      <Show when={c.name && !c.hideName && props.header !== false} fallback={<span class="interspan-visually-hidden">{c.name || "Actions"}</span>}>
        <Show when={c.hint} fallback={name()}>
          {(hint) => <Tooltip content={hint()}>{name()}</Tooltip>}
        </Show>
      </Show>
    );
  };
  return (
    <div class="interspan-table-frame" data-pin={props.pin}>
      <div class="interspan-table-wrap interspan-scroll" data-axis="x">
        <table class="interspan-table" aria-label={props.caption ? undefined : props.label} aria-busy={props.loading || undefined}>
          <Show when={props.caption}>
            <caption>{props.caption}</caption>
          </Show>
          <thead data-hidden={flag(props.header === false)}>
            <tr>
              <For each={props.columns}>
                {(c, j) => (
                  <th
                    scope="col"
                    data-align={c.align ?? "start"}
                    data-narrow={flag(c.narrow)}
                    data-wide={flag(c.wide)}
                    data-under={flag(c.under)}
                    data-nowrap={flag(c.nowrap)}
                    data-fold={flag(c.fold && j() > 0)}
                    aria-sort={isSortable(c) && props.header !== false ? directionOf(j()) : undefined}
                  >
                    {nameOf(c, j)}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <Show
              when={!isBlank() && !state()}
              fallback={
                <tr>
                  <td colSpan={props.columns.length} data-state={state()?.kind ?? "loading"}>
                    <div class="interspan-table-state">
                      <Show when={state()}>{(s) => <span>{s().message}</span>}</Show>
                      <Show when={retry()}>
                        {(onRetry) => (
                          <Button size="small" variant="plain" onClick={() => onRetry()()}>
                            Retry
                          </Button>
                        )}
                      </Show>
                    </div>
                  </td>
                </tr>
              }
            >
              <For each={props.rows}>
                {(row) => (
                  <tr>
                    <For each={props.columns}>
                      {(c, j) => (
                        <td data-align={c.align ?? "start"} data-tone={c.tone ?? "primary"} data-nowrap={flag(c.nowrap)} data-narrow={flag(c.narrow)} data-under={flag(c.under)} data-fold={flag(c.fold && j() > 0)}>
                          <Show when={!folded().includes(j())}>{row[j()]}</Show>
                          <Show when={j() === 0 && folded().some((k) => row[k])}>
                            <span class="interspan-table-folded">
                              <For each={folded().filter((k) => row[k])}>{(k) => <span>{row[k]}</span>}</For>
                            </span>
                          </Show>
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </Show>
          </tbody>
        </table>
      </div>
      <ScrollThumb axis="x" />
      <Show when={props.paging}>
        {(paging) => (
          <div class="interspan-table-paging">
            <span>{paging().range}</span>
            <span class="interspan-table-paging-steps">
              <Button size="small" variant="plain" disabled={!paging().onNewer} onClick={() => paging().onNewer?.()}>
                Newer
              </Button>
              <Button size="small" variant="plain" disabled={!paging().onOlder} onClick={() => paging().onOlder?.()}>
                Older
              </Button>
            </span>
          </div>
        )}
      </Show>
    </div>
  );
}
