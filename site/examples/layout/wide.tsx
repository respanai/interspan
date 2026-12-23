"use client";
import { useState } from "react";
import { Amount, Badge, Button, Field, Filters, Section, Stack, Table, Toolbar, type FilterField, type FilterValues } from "interspan/pages";
import { BarChart } from "interspan/charts";

const FIELDS = [
  { kind: "one", key: "provider", label: "Provider", all: "All providers", options: ["Anthropic", "OpenAI"].map((label) => ({ value: label, label })) },
] as const satisfies readonly FilterField[];
const ROUTES = [
  { name: "support-reply", provider: "Anthropic", requests: 48_210, spend: 1204.5 },
  { name: "ticket-tags", provider: "OpenAI", requests: 31_400, spend: 86.2 },
  { name: "call-summary", provider: "Anthropic", requests: 9_120, spend: 412 },
];
const DAYS = [820, 940, 1010, 760, 1180, 1240, 1090].map((spend, i) => ({ day: `Dec ${i + 14}`, spend }));

export default function LayoutWide() {
  const [search, setSearch] = useState("");
  const [value, setValue] = useState<FilterValues<typeof FIELDS>>({});
  const rows = ROUTES.filter((route) => route.name.includes(search.toLowerCase()) && (!value.provider || route.provider === value.provider));
  return (
    <Stack gap={40}>
      <Section wide name="Spend" action={<Button size="small" variant="secondary">Set budget</Button>}>
        <BarChart label="Spend" data={DAYS} x="day" y="spend" format="money" size="small" />
      </Section>
      <Section wide name="Routes" count={ROUTES.length} badge={<Badge tone="warning">1 slow</Badge>}>
        <Toolbar>
          <Field label="Search" hideLabel name="route" type="search" placeholder="Search routes" value={search} onChange={setSearch} />
          <Filters fields={FIELDS} value={value} onChange={setValue} />
        </Toolbar>
        <Table
          label="Routes"
          columns={[{ name: "Route" }, { name: "Provider" }, { name: "Requests", align: "end" }, { name: "Spend", align: "end" }]}
          rows={rows.map((route) => ({ id: route.name, cells: [route.name, route.provider, <Amount key="r" value={route.requests} />, <Amount key="s" value={route.spend} format="money" />] }))}
          state={rows.length === 0 ? { kind: "empty", message: "No routes match" } : undefined}
        />
      </Section>
    </Stack>
  );
}
