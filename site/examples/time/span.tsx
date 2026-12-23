"use client";
import { Table, Time } from "interspan/pages";

const MINUTE = 60_000;
const NOW = Date.now();

export default function TimeSpan() {
  return (
    <Table
      label="Keys"
      columns={[{ name: "Key" }, { name: "Incident" }, { name: "Last used" }]}
      rows={[
        ["Production", <Time key="i" value="2025-10-27T18:56:00Z" until="2025-10-27T19:12:00Z" format="moment" />, <Time key="u" value={NOW - 4 * MINUTE} empty="Never" />],
        ["Staging", <Time key="i" value={null} />, <Time key="u" value={null} empty="Never" />],
      ]}
    />
  );
}
