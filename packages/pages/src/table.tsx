import type { ReactNode } from "react";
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
  rows: ReactNode[][];
  caption?: string;
  label?: string;
  header?: boolean;
  paging?: TablePaging;
  pin?: "first" | "last";
}) {
  return (
    <div className="interspan-table-frame" data-pin={props.pin}>
      <div className="interspan-table-wrap interspan-scroll" data-axis="x">
        <table className="interspan-table" aria-label={props.caption ? undefined : props.label}>
          {props.caption ? <caption>{props.caption}</caption> : null}
          <thead data-hidden={flag(props.header === false)}>
            <tr>
              {props.columns.map((c, j) => (
                <th key={j} scope="col" data-align={c.align ?? "start"} data-narrow={flag(c.narrow)} data-nowrap={flag(c.nowrap)}>
                  {props.header === false ? <span className="interspan-visually-hidden">{c.name}</span> : c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {props.rows.map((row, i) => (
              <tr key={i}>
                {props.columns.map((c, j) => (
                  <td
                    key={j}
                    data-align={c.align ?? "start"}
                    data-tone={c.tone ?? "primary"}
                    data-nowrap={flag(c.nowrap)}
                    data-narrow={flag(c.narrow)}
                  >
                    {row[j]}
                  </td>
                ))}
              </tr>
            ))}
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
