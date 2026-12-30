"use client";
import { Table, Time } from "interspan/pages";

const HOUR = 3_600_000;
const NOW = Date.now();

export default function TimeBasic() {
  return (
    <Table
      label="The same times in three formats"
      columns={[{ name: "ago" }, { name: "ago, short" }, { name: "moment" }, { name: "day" }]}
      rows={[0.02, 3, 80, 9000, -120].map((hours) => {
        const at = NOW - hours * HOUR;
        return [<Time key="a" value={at} />, <Time key="s" value={at} short />, <Time key="m" value={at} format="moment" />, <Time key="d" value={at} format="day" />];
      })}
    />
  );
}
