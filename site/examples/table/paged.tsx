"use client";
import { useState } from "react";
import { Table } from "interspan/pages";

const TOTAL = 124;
const PAGE = 5;
const CALLS = Array.from({ length: TOTAL }, (_, i) => ({
  at: `Dec 15, ${String(12 - Math.floor(i / 12)).padStart(2, "0")}:${String((59 - i * 7) % 60 < 0 ? 0 : (59 - i * 7 + 600) % 60).padStart(2, "0")}`,
  stream: ["Loading dock", "Lobby", "Parking lot", "Back gate"][i % 4],
  seconds: 30 + ((i * 37) % 240),
}));

export default function TablePaged() {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(TOTAL / PAGE);
  const shown = CALLS.slice(page * PAGE, page * PAGE + PAGE);
  return (
    <Table
      label="Calls"
      columns={[{ name: "When", nowrap: true }, { name: "Stream" }, { name: "Seconds", align: "end" }]}
      rows={shown.map((c) => [c.at, c.stream, c.seconds])}
      paging={{
        range: `${page * PAGE + 1}–${Math.min(TOTAL, page * PAGE + PAGE)} of ${TOTAL}`,
        onNewer: page > 0 ? () => setPage(page - 1) : undefined,
        onOlder: page < pages - 1 ? () => setPage(page + 1) : undefined,
      }}
    />
  );
}
