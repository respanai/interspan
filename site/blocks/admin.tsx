"use client";
import { Heading, Page, Table, Text, type NavGroup } from "interspan/pages";

// Any 24 by 24 line icon. The sidebar sizes it to 16 and gives it the row's ink.
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Home = icon("M3 11l9-8 9 8M5 10v10h14V10");
const Users = icon("M16 20v-2a4 4 0 0 0-8 0v2M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M20 20v-2a3 3 0 0 0-2-2.8M4 20v-2a3 3 0 0 1 2-2.8");
const Folder = icon("M3 6h6l2 2h10v11H3z");
const Card = icon("M3 6h18v12H3zM3 10h18");
const Chart = icon("M4 20V10M10 20V4M16 20v-7M22 20H2");
const Shield = icon("M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 8v4M12 16h.01");
const Flag = icon("M5 21V4M5 4h12l-2 4 2 4H5");
const Key = icon("M15 7a4 4 0 1 1-3.5 6L4 20v-3h3v-3h3l1.5-1.5");
const List = icon("M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01");

const NAV: NavGroup[] = [
  {
    name: "Customers",
    items: [
      { name: "Home", href: "#home", icon: Home },
      { name: "Workspaces", href: "#workspaces", icon: Users },
      { name: "Projects", href: "#projects", icon: Folder },
      { name: "Billing", href: "#billing", icon: Card },
    ],
  },
  {
    name: "Health",
    items: [
      { name: "Usage", href: "#usage", icon: Chart },
      {
        name: "Anomalies",
        href: "#anomalies",
        icon: Shield,
        items: [
          { name: "Honeypot", href: "#honeypot" },
          { name: "Classifier", href: "#classifier" },
        ],
      },
      { name: "Flags", href: "#flags", icon: Flag },
    ],
  },
  {
    name: "Gateway",
    items: [
      { name: "Provider keys", href: "#keys", icon: Key },
      { name: "Audit log", href: "#audit", icon: List },
    ],
  },
];

const HITS = [
  { ip: "34.82.10.4", path: "/v1/admin", hits: "1.2K", last: "2m ago" },
  { ip: "185.220.101.7", path: "/.env", hits: "418", last: "9m ago" },
  { ip: "45.155.205.3", path: "/wp-login.php", hits: "96", last: "1h ago" },
];

/** An admin console: its pages as rows with icons in sections, and a page holding pages under it, open while you are in
 * it, with a hairline beside them. */
export default function Admin() {
  return (
    <Page
      layout="app"
      header="side"
      brand={{ logo: <Text as="span" size="heading">Respan</Text>, href: "#home", label: "Respan" }}
      home="#home"
      nav={{ groups: NAV, current: "#honeypot" }}
      account={{ name: "andy@respan.ai", items: [{ name: "Sign out", form: "sign-out" }] }}
    >
      <form id="sign-out" action="#signed-out" hidden />
      <Heading title="Honeypot" description="Requests to paths no customer calls" />
      <Table
        label="Honeypot hits"
        columns={[{ name: "IP" }, { name: "Path" }, { name: "Hits", narrow: true, align: "end" }, { name: "Last", narrow: true, align: "end" }]}
        rows={HITS.map((h) => [h.ip, h.path, h.hits, h.last])}
      />
    </Page>
  );
}
