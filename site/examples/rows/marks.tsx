"use client";
import { ProviderLogo, Rows, toast } from "interspan/pages";

const KIND = { icon: <ProviderLogo name="anthropic" colored decorative />, label: "Claude" };

const TASKS = [
  { id: "1", status: { mark: "circle-half" as const, tone: "attention" as const, label: "Waiting on you" }, title: "Connect the calendar", description: "Which account should it read?", trail: "1h" },
  { id: "2", status: { mark: "circle-three-quarters" as const, tone: "success" as const, label: "Ready for review" }, title: "Shorten the release notes", description: "The draft is ready to read", trail: "2h" },
  { id: "3", status: { mark: "circle-loading" as const, tone: "neutral" as const, label: "Working" }, title: "Speed up the tests", trail: "now" },
  { id: "4", status: { mark: "circle-dotted" as const, tone: "neutral" as const, label: "Idle" }, title: "Time each suite", level: 1 as const, trail: "5h" },
];

export default function RowsMarks() {
  return <Rows compact label="Tasks" items={TASKS.map((task) => ({ ...task, kind: KIND, onOpen: () => toast({ title: task.title }) }))} />;
}
