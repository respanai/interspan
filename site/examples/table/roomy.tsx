"use client";
import { Table } from "interspan/pages";

const PROJECTS = [
  { id: "p1", name: "Project Acme", owner: "Alex Chen", calls: "1,204" },
  { id: "p2", name: "Project Tide", owner: "Maya Patel", calls: "86" },
  { id: "p3", name: "Sandbox", owner: undefined, calls: "12" },
];

export default function TableRoomy() {
  return (
    <Table
      label="Projects"
      roomy
      columns={[{ name: "Project" }, { name: "Status", tone: "secondary" }, { name: "Calls", align: "end" }]}
      rows={PROJECTS.map((project) => ({
        id: project.id,
        label: project.name,
        cells: [
          project.owner ? (
            <>
              {project.name}
              <br />
              {project.owner}
            </>
          ) : (
            project.name
          ),
          "Active",
          project.calls,
        ],
        href: "/pages/table/",
      }))}
    />
  );
}
