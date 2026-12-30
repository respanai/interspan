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

/** An app with its places in a sidebar: the brand, the way across to the other app the same sign-in reaches, search, the
 * places as rows, the groups under quiet names that are links themselves, and at the foot who is signed in, with the mode
 * switch. Under the desktop width it is the header and its menu. */
export default function Plans() {
  return (
    <Page
      layout="app"
      header="side"
      brand={{
        logo: (
          <Text as="span" size="heading">
            Respan
          </Text>
        ),
        href: "#plans",
        label: "Respan",
      }}
      home="#plans"
      search={<Command items={SEARCH} placeholder="Search plans and projects" />}
      links={[
        { name: "Inbox", href: "#inbox" },
        { name: "Plans", href: "#plans", current: true },
        { name: "Runs", href: "#runs" },
      ]}
      nav={{ groups: NAV, current: "#plans" }}
      apps={{
        items: [
          { name: "Labwork", href: "#plans" },
          { name: "Gateway platform", href: "#gateway" },
        ],
        current: "#plans",
      }}
      secondary={[{ name: "Docs", href: "https://labwork.dev/docs" }, { name: "Reload to update", onSelect: () => location.reload() }]}
      account={{
        name: "mira@labwork.dev",
        items: [
          { name: "Settings", href: "#settings" },
          { name: "Sign out", form: "sign-out" },
        ],
      }}
    >
      <form id="sign-out" action="#signed-out" hidden />
      <Heading
        title="Plans"
        description="Dock safety, 4 plans"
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
