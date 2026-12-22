"use client";
import { useState } from "react";
import { Button, Dialog, Properties, Rows } from "interspan/pages";

const BRIEFS = [
  { id: "falls", brand: "youtube" as const, title: "Falls at night", description: "Elder care · Record every incident and discuss follow-up with night staff", trail: "7 nights", audience: "Night managers" },
  { id: "doors", brand: "linkedin" as const, title: "Doors left open", description: "Security", trail: "3 sites", audience: "Site leads" },
  { id: "queues", brand: "x" as const, title: "Queues at the counter", description: "Retail", trail: "2 stores", audience: "Store managers" },
];

export default function RowsOpen() {
  const [open, setOpen] = useState<string | null>(null);
  const brief = BRIEFS.find((b) => b.id === open);
  return (
    <>
      <Rows compact label="Briefs" current={open ?? undefined} items={BRIEFS.map(({ id, brand, title, description, trail }) => ({ id, brand, title, description, trail, onOpen: () => setOpen(id) }))} />
      <Dialog
        open={brief !== undefined}
        onClose={() => setOpen(null)}
        title={brief?.title ?? ""}
        actions={
          <Button variant="primary" onClick={() => setOpen(null)}>
            Done
          </Button>
        }
      >
        <Properties
          items={[
            { name: "Audience", value: brief?.audience ?? "" },
            { name: "Footage", value: brief?.trail ?? "" },
          ]}
        />
      </Dialog>
    </>
  );
}
