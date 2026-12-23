"use client";
import { useState } from "react";
import { Cell, Field, Filters, Grid, Heading, Page, StickyRow, TabLinks, Table, Text, Toolbar, type FilterField, type FilterValues } from "interspan/pages";
import { Stat } from "interspan/charts";

const NAV = [
  { name: "Workspace", items: [{ name: "Projects", href: "#projects" }, { name: "Usage", href: "#usage" }, { name: "Members", href: "#members" }] },
  { name: "Settings", items: [{ name: "Keys", href: "#keys" }, { name: "Billing", href: "#billing" }] },
];

const FIELDS = [
  { kind: "one", key: "model", label: "Model", all: "All models", options: ["span-02", "span-router"].map((value) => ({ value, label: value })) },
  { kind: "one", key: "status", label: "Status", all: "All statuses", options: [{ value: "200", label: "200" }, { value: "429", label: "429" }] },
] as const satisfies readonly FilterField[];

const PATHS = ["/chat/completions", "/responses", "/embeddings"];
const LOGS = Array.from({ length: 48 }, (_, i) => ({
  id: `req_${4180 - i}`,
  path: PATHS[(i * 7) % 3] ?? "/responses",
  model: i % 3 === 1 ? "span-router" : "span-02",
  status: i % 11 === 4 ? "429" : "200",
  ms: 180 + ((i * 137) % 640),
}));

/** A project's logs: its tabs and its filters stay under the title while the page scrolls, and the table's column names
 * stay under them. */
export default function Project() {
  const [search, setSearch] = useState("");
  const [value, setValue] = useState<FilterValues<typeof FIELDS>>({});
  const rows = LOGS.filter(
    (log) => `${log.id} ${log.path}`.includes(search.toLowerCase()) && (!value.model || log.model === value.model) && (!value.status || log.status === value.status),
  );
  return (
    <Page
      layout="app"
      header="side"
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#projects", label: "Tidewater" }}
      home="#projects"
      nav={{ groups: NAV, current: "#projects" }}
    >
      <Heading title="Harbor" />
      <StickyRow>
        <TabLinks
          label="Project"
          current="Logs"
          tabs={[{ name: "Overview", href: "#overview" }, { name: "Logs", href: "#logs" }, { name: "Prompts", href: "#prompts" }, { name: "Settings", href: "#settings" }]}
        />
      </StickyRow>
      <Grid>
        <Cell span={1}><Stat label="Requests" value={48200} /></Cell>
        <Cell span={1}><Stat label="Spend" value={1240} format="money" /></Cell>
        <Cell span={1}><Stat label="Latency" value={412} format="duration" /></Cell>
        <Cell span={1}><Stat label="Errors" value={0.004} format="percent" /></Cell>
      </Grid>
      <StickyRow>
        <Toolbar>
          <Field label="Search" hideLabel name="log" type="search" placeholder="Search logs" value={search} onChange={setSearch} />
          <Filters fields={FIELDS} value={value} onChange={setValue} />
        </Toolbar>
      </StickyRow>
      <Table
        label="Logs"
        columns={[{ name: "Request" }, { name: "Path" }, { name: "Model" }, { name: "Status" }, { name: "Latency", align: "end" }]}
        rows={rows.map((log) => ({ id: log.id, cells: [log.id, log.path, log.model, log.status, `${log.ms} ms`] }))}
        state={rows.length === 0 ? { kind: "empty", message: "No logs match" } : undefined}
      />
    </Page>
  );
}
