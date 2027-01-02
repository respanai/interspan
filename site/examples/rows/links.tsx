"use client";
import { useState } from "react";
import { Rows, toast } from "interspan/pages";

const pull = (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5.5 3.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M5.5 12.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M14.5 12.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M3.5 5.5v5M12.5 10.5v-5a2 2 0 0 0-2-2H8M10 1.5l-2 2 2 2" />
  </svg>
);

const TASKS = [
  { id: "1", title: "Speed up the tests", description: "Asked Leo to review 640", people: { label: "In this task:", list: [{ name: "Maya Patel", role: "owner" as const }, { name: "Alex Chen", role: "editor" as const }, { name: "Leo Park", role: "viewer" as const }] }, trail: "2h", links: [{ label: "#641 failing", icon: pull, href: "#641", tone: "error" as const }, { label: "#640", icon: pull, href: "#640" }, { label: "#613", icon: pull, href: "#613", isClosed: true }] },
  { id: "3", title: "Time each suite", level: 1 as const, trail: "2h", links: [{ label: "#638", name: "#638 merged", icon: pull, href: "#638", tone: "success" as const }] },
  { id: "4", title: "Split the slow one", level: 1 as const, trail: "1h", links: [] },
  { id: "2", title: "Write the release notes", description: "The draft is ready to read", people: { label: "In this task:", list: [{ name: "Leo Park", role: "owner" as const }] }, trail: "Yesterday", links: [] },
];

export default function RowsLinks() {
  const [tasks, setTasks] = useState(TASKS);
  const resolve = (id: string) => setTasks((all) => all.filter((task) => task.id !== id));
  return (
    <Rows
      compact
      label="Tasks"
      items={tasks.map((task) => ({
        ...task,
        onOpen: () => toast({ title: task.title }),
        menu: [
          { name: "Copy link", onSelect: () => toast({ title: "Copied" }) },
          { group: "end", name: "Resolve", keys: ["A"], onSelect: () => resolve(task.id) },
        ],
      }))}
    />
  );
}
