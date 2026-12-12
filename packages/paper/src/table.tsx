import type { ReactNode } from "react";

export type Column = {
  name: string;
  /** end for numbers, so their digits line up. */
  align?: "start" | "end";
  tone?: "ink" | "gray";
  nowrap?: boolean;
  /** Only as wide as what it holds. */
  fit?: boolean;
};

/** Rows on hairlines. Each row has one cell per column, in order. */
export function Table(props: { columns: Column[]; rows: ReactNode[][] }) {
  return (
    <div className="paper-table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            {props.columns.map((c) => (
              <th key={c.name} scope="col" data-align={c.align ?? "start"} data-fit={c.fit ? "" : undefined}>
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => {
                const c = props.columns[j];
                return (
                  <td key={j} data-align={c?.align ?? "start"} data-tone={c?.tone ?? "ink"} data-nowrap={c?.nowrap ? "" : undefined} data-fit={c?.fit ? "" : undefined}>
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
