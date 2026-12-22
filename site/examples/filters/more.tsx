"use client";
import { useState } from "react";
import { Filters, type FilterField, type FilterValues } from "interspan/pages";

const plain = (...labels: string[]) => labels.map((label) => ({ value: label.toLowerCase(), label }));

const FIELDS = [
  { kind: "one", key: "status", label: "Status", defaultValue: "live", options: plain("Live", "Paused", "Archived") },
  { kind: "one", key: "plan", label: "Plan", all: "All plans", options: plain("Free", "Team", "Enterprise") },
  { kind: "many", key: "region", label: "Region", all: "All regions", options: plain("Frankfurt", "Oregon", "Tokyo") },
  { kind: "range", key: "members", label: "Members", presets: [{ label: "Just one", min: 1, max: 1 }, { label: "Large", min: 50 }] },
  { kind: "one", key: "owner", label: "Owner", all: "All owners", options: plain("Alex Chen", "Maya Patel", "Sam Reed") },
  { kind: "many", key: "source", label: "Source", all: "All sources", options: plain("Referral", "Search", "Event", "Docs") },
  { kind: "one", key: "access", label: "Access", all: "Any access", options: plain("Admin", "Member", "Viewer") },
  {
    kind: "text",
    key: "ip",
    label: "IP address",
    placeholder: "203.0.113.7",
    validate: (value) => (/^\d+(\.\d+){3}$/.test(value) ? null : "Enter a full address"),
  },
] as const satisfies readonly FilterField[];

export default function FiltersMore() {
  const [value, setValue] = useState<FilterValues<typeof FIELDS>>({});
  return <Filters fields={FIELDS} value={value} onChange={setValue} />;
}
