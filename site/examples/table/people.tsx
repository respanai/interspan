"use client";
import { Avatar, Badge, Menu, Table } from "interspan/pages";

const more = (
  <svg viewBox="0 0 16 16" fill="currentColor">
    <path d="M4 7h2v2H4zM7 7h2v2H7zM10 7h2v2h-2z" />
  </svg>
);

/** What the row's menu does to one member. */
const act = (what: string, name: string) => () => console.info(`${what} ${name}`);

const menu = (name: string) => (
  <Menu
    key="menu"
    label={`Actions for ${name}`}
    icon={more}
    items={[
      { name: "Change role", onSelect: act("Change role", name) },
      { name: "Remove", danger: true, onSelect: act("Remove", name) },
    ]}
  />
);

export default function TablePeople() {
  return (
    <Table
      columns={[{ name: "Member" }, { name: "Role" }, { name: "Last active", align: "end" }, { name: "", narrow: true, align: "end" }]}
      rows={[
        [<Avatar key="a" name="Alex Chen" showName description="alex@tide.dev" marks={<Badge tone="warning">OOO</Badge>} />, "Owner", "Today", menu("Alex Chen")],
        [<Avatar key="m" name="Maya Patel" showName description="maya.patel@tidewater-research.dev" />, "Member", "Yesterday", menu("Maya Patel")],
        [<Avatar key="s" name="Labeling agent" kind="agent" showName description="Runs every hour" />, "Agent", "5 min ago", menu("Labeling agent")],
      ]}
    />
  );
}
