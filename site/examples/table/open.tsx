"use client";
import { Table } from "interspan/pages";

const CALLS = [
  { id: "a1", model: "Alpha", ms: 812, cost: 0.0124 },
  { id: "b2", model: "Beta", ms: 1430, cost: 0.0031 },
  { id: "c3", model: "Gamma", ms: 265, cost: 0.0008 },
];

export default function TableOpen() {
  return (
    <Table
      label="Models"
      columns={[{ name: "Model" }, { name: "Latency", align: "end" }, { name: "Cost", align: "end" }]}
      rows={CALLS.map((call) => ({
        id: call.id,
        cells: [call.model, `${call.ms.toLocaleString("en-US")} ms`, `$${call.cost.toFixed(4)}`],
        href: "/pages/table/",
        menu: [
          { name: "Copy name", onSelect: () => void navigator.clipboard.writeText(call.model) },
          { name: "Compare", href: "/pages/compare/" },
        ],
      }))}
    />
  );
}
