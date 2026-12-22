"use client";
import { useState } from "react";
import { Table } from "interspan/pages";

const TOTAL = 240;

export default function TableFill() {
  const [size, setSize] = useState(25);
  const [page, setPage] = useState(0);
  const from = page * size;
  const to = Math.min(TOTAL, from + size);
  return (
    <div style={{ height: 320 }}>
      <Table
        fill
        label="Customers"
        columns={[{ name: "Customer" }, { name: "Calls", align: "end" }, { name: "Cost", align: "end" }]}
        rows={Array.from({ length: to - from }, (_, i) => [`Customer ${from + i + 1}`, (9000 - (from + i) * 31).toLocaleString("en-US"), `$${(900 - (from + i) * 3.1).toFixed(2)}`])}
        footer={["Total", "1,270,920", "$127,092.00"]}
        paging={{
          range: `${from + 1}–${to} of ${TOTAL}`,
          size: {
            value: size,
            options: [10, 25, 50],
            onChange: (next) => {
              setSize(next);
              setPage(0);
            },
          },
          onPrevious: page > 0 ? () => setPage(page - 1) : undefined,
          onNext: to < TOTAL ? () => setPage(page + 1) : undefined,
        }}
      />
    </div>
  );
}
