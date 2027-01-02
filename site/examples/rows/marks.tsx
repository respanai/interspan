"use client";
import { Rows, toast } from "interspan/pages";

const TASKS = [
  { id: "1", status: { mark: "waiting" as const, tone: "attention" as const, label: "Waiting on you" }, title: "Connect the calendar", description: "Which account should it read?", trail: "1h" },
  { id: "2", status: { mark: "review" as const, tone: "success" as const, label: "Ready for review" }, title: "Shorten the release notes", description: "The draft is ready to read", trail: "2h" },
  { id: "3", status: { mark: "working" as const, tone: "neutral" as const, label: "Working" }, title: "Speed up the tests", trail: "now" },
  { id: "4", status: { mark: "idle" as const, tone: "neutral" as const, label: "Idle" }, title: "Time each suite", trail: "5h" },
];

export default function RowsMarks() {
  return <Rows compact label="Tasks" items={TASKS.map((task) => ({ ...task, onOpen: () => toast({ title: task.title }) }))} />;
}
