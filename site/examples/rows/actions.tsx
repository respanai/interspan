"use client";
import { useState } from "react";
import { Rows, toast } from "interspan/pages";

const archive = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="4" rx="1" />
    <path d="M5 8.5v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9M10 12.5h4" />
  </svg>
);
const receipt = (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" />
    <path d="M9 8.5h6M9 12h6" />
  </svg>
);

const MAIL = [
  { id: "1", title: "Priya Raman", description: "Gateway volume tier · If the tier works we can move all traffic next week", trail: "3:26 PM", unread: true },
  { id: "2", title: "Leo Martins", description: "Order form redlines · Only the termination clause is open", trail: "9:02 AM", unread: false },
  { id: "3", title: "Receipts", icon: receipt, description: "Stripe, AWS, Mercury", trail: "4", unread: false },
];

export default function RowsActions() {
  const [mail, setMail] = useState(MAIL);
  return (
    <Rows
      compact
      label="Inbox"
      items={mail.map(({ id, title, icon, description, trail, unread }) => ({
        id,
        title,
        icon,
        description,
        trail,
        badge: unread ? { tone: "unread" as const, label: "Unread" } : undefined,
        onOpen: () => setMail((m) => m.map((x) => (x.id === id ? { ...x, unread: false } : x))),
        actions: [{ label: "Archive", icon: archive, onSelect: () => (setMail((m) => m.filter((x) => x.id !== id)), toast({ title: "Archived" })) }],
      }))}
    />
  );
}
