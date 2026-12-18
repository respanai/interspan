"use client";
import { useState } from "react";
import { Rows } from "interspan/pages";

const PEOPLE = [
  { value: "mara", title: "Mara Okafor", detail: "@mara · English", trail: 42, badge: { tone: "success" as const, label: "Keep" } },
  { value: "li", title: "Li Wen", detail: "@liwen · Chinese", trail: 17, badge: { tone: "warning" as const, label: "Review" } },
  { value: "sam", title: "Sam Ortiz", detail: "@samortiz · Spanish", trail: 9, badge: { tone: "unread" as const, label: "Unread" } },
  { value: "noor", title: "Noor Haddad, who writes about night shifts in care homes", detail: "@noor · Arabic", trail: 3, badge: { tone: "error" as const, label: "Drop" } },
];

export default function RowsChoose() {
  const [chosen, setChosen] = useState("li");
  return <Rows label="Creators" items={PEOPLE} value={chosen} onValueChange={setChosen} />;
}
