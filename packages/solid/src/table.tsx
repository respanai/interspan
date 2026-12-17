import { For, Show, type JSX } from "solid-js";
import { Button } from "./button";
import { flag } from "./flag";
import { ScrollThumb } from "./scroll-thumb";

/** Which rows are shown, "1–50 of 1,204", and the steps to the pages either side. */
export type TablePaging = { range: string; onNewer?: () => void; onOlder?: () => void };

export type TableColumn = {
  name: string;
  /** end for numbers, so their digits line up. */
  align?: "start" | "end";
  tone?: "primary" | "secondary";
  /** With narrow: never wraps, at any width (tokens, values). The table then sizes its columns by what they hold. */
  nowrap?: boolean;
  /** A mark or a few words: the column is 104 wide, and longer words wrap inside it. */
  narrow?: boolean;
};

/**
 * Rows on hairlines. The columns decide the shape: each row gives one cell per column, in order.
 * caption: what the table holds, shown above it. Without one, give `label`, so a screen reader can name the table.
 * header: false hides the row of column names, for a list of names and scores. A screen reader still reads them.
 * paging: a long table shown a page at a time. Under it, on its own line, which rows these are and Newer and Older.
 * Leave out onNewer on the first page and onOlder on the last: that button is hidden and keeps its room.
 * pin: the column that stays in view while a table too wide for the window swipes sideways: first for the names, last for
 * the figure the rows add up to (Amount).
 */
export function Table(props: {
  columns: TableColumn[];
  rows: JSX.Element[][];
  caption?: string;
  label?: string;
  header?: boolean;
  paging?: TablePaging;
  pin?: "first" | "last";
}) {
  return (
    <div class="interspan-table-frame" data-pin={props.pin}>
      <div class="interspan-table-wrap interspan-scroll" data-axis="x">
        <table class="interspan-table" aria-label={props.caption ? undefined : props.label}>
          <Show when={props.caption}>
            <caption>{props.caption}</caption>
          </Show>
          <thead data-hidden={flag(props.header === false)}>
            <tr>
              <For each={props.columns}>
                {(c) => (
                  <th scope="col" data-align={c.align ?? "start"} data-narrow={flag(c.narrow)} data-nowrap={flag(c.nowrap)}>
                    {props.header === false ? <span class="interspan-visually-hidden">{c.name}</span> : c.name}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={props.rows}>
              {(row) => (
                <tr>
                  <For each={props.columns}>
                    {(c, j) => (
                      <td data-align={c.align ?? "start"} data-tone={c.tone ?? "primary"} data-nowrap={flag(c.nowrap)} data-narrow={flag(c.narrow)}>
                        {row[j()]}
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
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
