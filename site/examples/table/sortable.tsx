"use client";
import { useState } from "react";
import { Table, type TableSort } from "interspan/pages";

// Context in tokens, then the price per million input and output tokens, in dollars.
const MODELS: [string, number, number, number][] = [
  ["Alpha", 200_000, 3, 15],
  ["Beta", 128_000, 0.5, 1.5],
  ["Gamma", 1_000_000, 1.25, 5],
  ["Delta", 32_000, 0.1, 0.4],
];

export default function TableSortable() {
  const [sort, setSort] = useState<TableSort>({ column: 2, direction: "ascending" });
  const sign = sort.direction === "ascending" ? 1 : -1;
  const sorted = [...MODELS].sort((a, b) => {
    const x = a[sort.column] ?? 0;
    const y = b[sort.column] ?? 0;
    return sign * (typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y));
  });
  return (
    <Table
      label="Models"
      sort={sort}
      onSort={setSort}
      columns={[
        { name: "Model", wide: true, sortable: true },
        { name: "Context", align: "end", sortable: true, hint: "Longest prompt, in tokens" },
        { name: "Input", align: "end", sortable: true, hint: "Price per million input tokens" },
        { name: "Output", align: "end", sortable: true, hint: "Price per million output tokens" },
      ]}
      rows={sorted.map(([name, context, input, output]) => [name, context.toLocaleString("en-US"), `$${input.toFixed(2)}`, `$${output.toFixed(2)}`])}
    />
  );
}
