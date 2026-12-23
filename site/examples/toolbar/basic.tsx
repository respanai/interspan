"use client";
import { useState } from "react";
import { Button, Cell, Field, Filters, Grid, Menu, Stack, Table, Toolbar, type FilterField, type FilterValues } from "interspan/pages";
import { Stat } from "interspan/charts";

const plain = (...labels: string[]) => labels.map((label) => ({ value: label.toLowerCase(), label }));
const FIELDS = [
  { kind: "one", key: "plan", label: "Plan", all: "All plans", options: plain("Free", "Team", "Enterprise") },
  { kind: "many", key: "region", label: "Region", all: "All regions", options: plain("Frankfurt", "Oregon", "Tokyo") },
  { kind: "range", key: "members", label: "Members", presets: [{ label: "Large", min: 50 }] },
  { kind: "one", key: "owner", label: "Owner", all: "All owners", options: plain("Alex Chen", "Maya Patel") },
] as const satisfies readonly FilterField[];
const TEAMS = [
  { id: "a", name: "Acme", plan: "team", region: "oregon", owner: "alex chen", members: 24 },
  { id: "b", name: "North", plan: "enterprise", region: "tokyo", owner: "maya patel", members: 180 },
  { id: "c", name: "Wayne", plan: "free", region: "frankfurt", owner: "alex chen", members: 3 },
];
const labelOf = (key: "plan" | "region" | "owner", value: string) => FIELDS.flatMap((f) => (f.key === key ? [...f.options] : [])).find((o) => o.value === value)?.label;

/** Whether a workspace passes every filter that is set. */
const passes = (t: (typeof TEAMS)[number], { plan, region, members, owner }: FilterValues<typeof FIELDS>) =>
  (!plan || t.plan === plan) &&
  (!region || region.includes(t.region)) &&
  (!owner || t.owner === owner) &&
  t.members >= (members?.min ?? 0) &&
  t.members <= (members?.max ?? Infinity);

export default function ToolbarBasic() {
  const [search, setSearch] = useState("");
  const [value, setValue] = useState<FilterValues<typeof FIELDS>>({ plan: "team" });
  const [showsOwner, setShowsOwner] = useState(true);
  const rows = TEAMS.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()) && passes(t, value));
  return (
    <Stack gap={24}>
      <Grid>
        <Cell span={1}><Stat label="Workspaces" value={1204} /></Cell>
        <Cell span={1}><Stat label="Members" value={18200} /></Cell>
        <Cell span={1}><Stat label="Spend" value={42600} format="money" /></Cell>
        <Cell span={1}><Stat label="Errors" value={0.004} format="percent" /></Cell>
      </Grid>
      <Toolbar
        end={
          <>
            <Menu label="View" items={[{ name: "Owner", checked: showsOwner, onChange: setShowsOwner }]} />
            <Button label="Export" variant="secondary" icon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11" /></svg>} />
          </>
        }
      >
        <Field label="Search" hideLabel name="workspace" type="search" placeholder="Search workspaces" value={search} onChange={setSearch} />
        <Filters fields={FIELDS} value={value} onChange={setValue} />
      </Toolbar>
      <Table
        label="Workspaces"
        columns={[{ name: "Workspace" }, { name: "Plan" }, { name: "Region" }, ...(showsOwner ? [{ name: "Owner" }] : []), { name: "Members", align: "end" as const }]}
        rows={rows.map((t) => ({ id: t.id, cells: [t.name, labelOf("plan", t.plan), labelOf("region", t.region), ...(showsOwner ? [labelOf("owner", t.owner)] : []), String(t.members)] }))}
        state={rows.length === 0 ? { kind: "empty", message: "No workspaces match" } : undefined}
      />
    </Stack>
  );
}
