import type { ReactNode } from "react";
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
  rows: ReactNode[][];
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
  const isBlank = props.loading === true && (props.state !== undefined || props.rows.length === 0);
  const state = isBlank ? undefined : props.state;
  const folded = props.columns.flatMap((c, j) => (c.fold && j > 0 ? [j] : []));
  const nameOf = (c: TableColumn, j: number) => {
    if (!c.name) return <span className="interspan-visually-hidden">Actions</span>;
    if (props.header === false || c.hideName) return <span className="interspan-visually-hidden">{c.name}</span>;
    const onSort = c.sortable ? props.onSort : undefined;
    const direction = props.sort?.column === j ? props.sort.direction : undefined;
    const name = onSort ? (
      <button
        type="button"
        className="interspan-table-sort"
        data-hint={flag(c.hint !== undefined)}
        data-direction={direction}
        onClick={() => onSort({ column: j, direction: direction === "ascending" ? "descending" : "ascending" })}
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
    return c.hint !== undefined ? <Tooltip content={c.hint}>{name}</Tooltip> : name;
  };
  return (
    <div className="interspan-table-frame" data-pin={props.pin}>
      <div className="interspan-table-wrap interspan-scroll" data-axis="x">
        <table className="interspan-table" aria-label={props.caption ? undefined : props.label} aria-busy={props.loading || undefined}>
          {props.caption ? <caption>{props.caption}</caption> : null}
          <thead data-hidden={flag(props.header === false)}>
            <tr>
              {props.columns.map((c, j) => (
                <th
                  key={j}
                  scope="col"
                  data-align={c.align ?? "start"}
                  data-narrow={flag(c.narrow)}
                  data-wide={flag(c.wide)}
                  data-under={flag(c.under)}
                  data-nowrap={flag(c.nowrap)}
                  data-fold={flag(c.fold && j > 0)}
                  aria-sort={c.sortable && props.onSort && props.header !== false && props.sort?.column === j ? props.sort.direction : undefined}
                >
                  {nameOf(c, j)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isBlank || state ? (
              <tr>
                <td colSpan={props.columns.length} data-state={state?.kind ?? "loading"}>
                  <div className="interspan-table-state">
                    {state ? <span>{state.message}</span> : null}
                    {state?.kind === "error" && state.retry ? (
                      <Button size="small" variant="plain" onClick={state.retry}>
                        Retry
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ) : (
              props.rows.map((row, i) => (
                <tr key={i}>
                  {props.columns.map((c, j) => (
                    <td
                      key={j}
                      data-align={c.align ?? "start"}
                      data-tone={c.tone ?? "primary"}
                      data-nowrap={flag(c.nowrap)}
                      data-narrow={flag(c.narrow)}
                      data-under={flag(c.under)}
                      data-fold={flag(c.fold && j > 0)}
                    >
                      {row[j]}
                      {j === 0 && folded.some((k) => row[k]) ? (
                        <span className="interspan-table-folded">
                          {folded.map((k) => (row[k] ? <span key={k}>{row[k]}</span> : null))}
                        </span>
                      ) : null}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <ScrollThumb axis="x" />
      {props.paging ? (
        <div className="interspan-table-paging">
          <span>{props.paging.range}</span>
          <span className="interspan-table-paging-steps">
            <Button size="small" variant="plain" disabled={!props.paging.onNewer} onClick={props.paging.onNewer}>
              Newer
            </Button>
            <Button size="small" variant="plain" disabled={!props.paging.onOlder} onClick={props.paging.onOlder}>
              Older
            </Button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
