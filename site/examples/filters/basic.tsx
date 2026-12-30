"use client";
import { useState } from "react";
import { Filters, Stack, Table, type FilterField, type FilterValues } from "interspan/pages";

const REQUESTS = [
  { id: "a", project: "acme", provider: "openai", model: "gpt-5.5", ms: 820, cost: 0.042 },
  { id: "b", project: "acme", provider: "anthropic", model: "claude-sonnet-4-5", ms: 1460, cost: 0.061 },
  { id: "c", project: "north", provider: "google", model: "gemini-2.5-pro", ms: 390, cost: 0.018 },
  { id: "d", project: "wayne", provider: "openai", model: "gpt-5.5", ms: 2310, cost: 0.094 },
  { id: "e", project: "north", provider: "respan", model: "span-02", ms: 240, cost: 0.006 },
];
const NAMES: Record<string, string> = { acme: "Acme", north: "North", wayne: "Wayne", openai: "OpenAI", anthropic: "Anthropic", google: "Google", respan: "Respan" };
const optionsOf = (key: "project" | "provider") =>
  [...new Set(REQUESTS.map((r) => r[key]))].map((value) => ({ value, label: NAMES[value] ?? value, count: REQUESTS.filter((r) => r[key] === value).length }));

const FIELDS = [
  { kind: "one", key: "project", label: "Project", all: "All projects", options: optionsOf("project") },
  { kind: "many", key: "provider", label: "Provider", all: "All providers", options: optionsOf("provider") },
  { kind: "text", key: "model", label: "Model", placeholder: "Part of its name" },
  {
    kind: "range",
    key: "latency",
    label: "Latency",
    unit: { text: "ms", side: "after" },
    presets: [
      { label: "Fast", max: 500 },
      { label: "Slow", min: 2000 },
    ],
  },
  {
    kind: "compare",
    key: "cost",
    label: "Cost",
    input: "number",
    unit: { text: "$", side: "before" },
    operators: [
      { value: "gt", label: "over" },
      { value: "lt", label: "under" },
    ],
  },
] as const satisfies readonly FilterField[];

/** Whether a request passes every filter that is set. */
const passes = (r: (typeof REQUESTS)[number], { project, provider, model, latency, cost }: FilterValues<typeof FIELDS>) =>
  (!project || r.project === project) &&
  (!provider || provider.includes(r.provider)) &&
  (!model || r.model.includes(model)) &&
  r.ms >= (latency?.min ?? 0) &&
  r.ms <= (latency?.max ?? Infinity) &&
  (!cost || (cost.operator === "gt" ? r.cost > Number(cost.value) : r.cost < Number(cost.value)));

export default function FiltersBasic() {
  const [value, setValue] = useState<FilterValues<typeof FIELDS>>({ project: "acme", latency: { min: 500, max: 2000 } });
  const rows = REQUESTS.filter((r) => passes(r, value));
  return (
    <Stack gap={24}>
      <Filters fields={FIELDS} value={value} onChange={setValue} />
      <Table
        label="Requests"
        columns={[{ name: "Project" }, { name: "Model" }, { name: "Latency", align: "end" }, { name: "Cost", align: "end" }]}
        rows={rows.map((r) => ({ id: r.id, cells: [NAMES[r.project], r.model, `${r.ms.toLocaleString("en-US")} ms`, `$${r.cost.toFixed(3)}`] }))}
        state={rows.length === 0 ? { kind: "empty", message: "No requests match" } : undefined}
      />
    </Stack>
  );
}
