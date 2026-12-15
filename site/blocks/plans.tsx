"use client";
import { Badge, Button, Command, Heading, Page, Table, Text } from "interspan/pages";

const PLANS = [
  { name: "Dock safety v4", owner: "Mira", runs: "12 runs", status: "Running" },
  { name: "Night shift recall", owner: "Theo", runs: "8 runs", status: "Planned" },
  { name: "Forklift near miss", owner: "Ana", runs: "21 runs", status: "Done" },
  { name: "Loading bay counts", owner: "Sam", runs: "5 runs", status: "Planned" },
];

const NAV = [
  {
    name: "Projects",
    href: "#projects",
    items: [
      { name: "Dock safety", href: "#dock" },
      { name: "Retail floor", href: "#retail" },
      { name: "Warehouse counts", href: "#warehouse" },
    ],
  },
  {
    name: "Data",
    href: "#data",
    items: [
      { name: "Datasets", href: "#datasets" },
      { name: "Benchmarks", href: "#benchmarks" },
    ],
  },
];

const SEARCH = [
  ...PLANS.map((p) => ({ group: "Plans", title: p.name, trail: p.status, href: "#plans" })),
  ...NAV.flatMap((g) => g.items.map((i) => ({ group: g.name, title: i.name, href: i.href }))),
];

/** An app with its places in a sidebar: the brand, search and an action, the places as rows, the groups under quiet names
 * that are links themselves, and the mode switch at the foot. Under the desktop width it is the header and its menu. */
export default function Plans() {
  return (
    <Page
      layout="app"
      header="side"
      brand={{
        logo: (
          <Text as="span" size="heading">
            Labwork
          </Text>
        ),
        href: "#plans",
        label: "Labwork",
      }}
      home="#plans"
      search={<Command items={SEARCH} placeholder="Search plans and projects" />}
      links={[
        { name: "Inbox", href: "#inbox" },
        { name: "Plans", href: "#plans", current: true },
        { name: "Runs", href: "#runs" },
      ]}
      nav={{ groups: NAV, current: "#plans" }}
      modeSwitch
    >
      <Heading
        title="Plans"
        description="Dock safety · 4 plans"
        actions={<Button variant="primary">New plan</Button>}
      />
      <Table
        label="Plans"
        columns={[{ name: "Plan" }, { name: "Owner", narrow: true }, { name: "Runs", narrow: true }, { name: "Status", narrow: true, align: "end" }]}
        rows={PLANS.map((p) => [p.name, p.owner, p.runs, <Badge key="s" tone={p.status === "Done" ? "success" : "neutral"}>
            {p.status}
          </Badge>])}
      />
    </Page>
  );
}
