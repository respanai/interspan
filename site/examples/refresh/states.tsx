"use client";
import { Refresh, Table } from "interspan/pages";

const HOUR = 3_600_000;
const NOW = Date.now();
const nothing = () => {};

export default function RefreshStates() {
  const states = [
    { name: "Fresh", updated: NOW - 0.2 * HOUR },
    { name: "Stale", updated: NOW - 50 * HOUR, state: "stale" },
    { name: "Running", updated: NOW - 50 * HOUR, state: "running", since: NOW - 42_000 },
    { name: "Failed", updated: NOW - 50 * HOUR, state: "failed" },
  ] as const;
  return (
    <Table
      label="States"
      columns={[{ name: "State" }, { name: "Icon" }, { name: "Words" }]}
      rows={states.map(({ name, ...state }) => [name, <Refresh key="i" source="Stripe" onRefresh={nothing} {...state} />, <Refresh key="w" source="OpenRouter" label="Sync prices" onRefresh={nothing} {...state} />])}
    />
  );
}
