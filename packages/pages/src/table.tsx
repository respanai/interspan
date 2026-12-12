import type { ReactNode } from "react";
import { flag } from "./flag";

export type TableColumn = {
  name: string;
  /** end for numbers, so their digits line up. */
  align?: "start" | "end";
  tone?: "ink" | "soft";
  nowrap?: boolean;
  /** A mark or a few words: the column is 104 wide, and longer words wrap inside it. */
  narrow?: boolean;
};

/**
 * Rows on hairlines. The columns decide the shape: each row gives one cell per column, in order.
 * caption: what the table holds, shown above it. Without one, give `label`, so a screen reader can name the table.
 */
export function Table(props: { columns: TableColumn[]; rows: ReactNode[][]; caption?: string; label?: string }) {
  return (
    <div className="interspan-table-wrap">
      <table className="interspan-table" aria-label={props.caption ? undefined : props.label}>
        {props.caption ? <caption>{props.caption}</caption> : null}
        <thead>
          <tr>
            {props.columns.map((c, j) => (
              <th key={j} scope="col" data-align={c.align ?? "start"} data-narrow={flag(c.narrow)}>
                {c.name}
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
                  data-tone={c.tone ?? "ink"}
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
  );
}
