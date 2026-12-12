import type { ReactNode } from "react";

export type TableColumn = {
  name: string;
  /** end for numbers, so their digits line up. */
  align?: "start" | "end";
  tone?: "ink" | "soft";
  nowrap?: boolean;
  /** A mark or one word: the column is 104 wide. */
  narrow?: boolean;
};

/** Rows on hairlines. The columns decide the shape: each row gives one cell per column, in order. */
export function Table(props: { columns: TableColumn[]; rows: ReactNode[][] }) {
  return (
    <div className="paper-table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            {props.columns.map((c, j) => (
              <th key={j} scope="col" data-align={c.align ?? "start"} data-narrow={c.narrow ? "" : undefined}>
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
                  data-nowrap={c.nowrap ? "" : undefined}
                  data-narrow={c.narrow ? "" : undefined}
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
