"use client";
import { useState } from "react";
import { Rows } from "interspan/pages";

const ACCOUNTS = [
  { id: "work", title: "Work", description: "Max 20x", meter: { label: "Weekly", value: 0.71, isOver: true } },
  { id: "personal", title: "Personal", description: "Plus", meter: { label: "5-hour", value: 0.08 } },
  { id: "tests", title: "Tests", description: "Pro", meter: { label: "Resets in 2h", value: 1 } },
];

export default function RowsLimits() {
  const [open, setOpen] = useState<string>();
  return <Rows compact label="Accounts" current={open} items={ACCOUNTS.map((account) => ({ ...account, onOpen: () => setOpen(account.id) }))} />;
}
