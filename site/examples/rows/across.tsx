"use client";
import { useState } from "react";
import { Rows, toast } from "interspan/pages";

const archive = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="4" rx="1" />
    <path d="M5 8.5v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9M10 12.5h4" />
  </svg>
);

const MAIL = [
  { id: "1", title: "Priya Raman", topic: "Gateway volume tier", description: "If the tier works we can move all traffic next week", note: "Team", trail: "4:34 PM", unread: true },
  { id: "2", title: "Harvey Chen", topic: "Eval results", description: "Pareto chart attached, latency is flat", note: "Work", trail: "3:46 PM", unread: true },
  { id: "3", title: "Leo Martins", topic: "Order form redlines", description: "Only the termination clause is open", note: "Work", trail: "10:10 AM", unread: false },
  { id: "4", title: "Emily Zhao", topic: "Dinner Saturday?", description: "We found a new place in Mountain View", note: "Personal", trail: "9:02 AM", unread: false },
];

export default function RowsAcross() {
  const [mail, setMail] = useState(MAIL);
  return (
    <Rows
      across
      label="Today"
      items={mail.map(({ unread, ...line }) => ({
        ...line,
        badge: unread ? { tone: "unread" as const, label: "Unread" } : undefined,
        onOpen: () => setMail((m) => m.map((x) => (x.id === line.id ? { ...x, unread: false } : x))),
        actions: [{ label: "Archive", icon: archive, onSelect: () => (setMail((m) => m.filter((x) => x.id !== line.id)), toast({ title: "Archived" })) }],
      }))}
    />
  );
}
