"use client";
import { useState } from "react";
import { Button, Dialog, Properties, Rows } from "interspan/pages";

const BRIEFS = [
  { id: "falls", title: "Falls at night", detail: "Elder care · Email", trail: "7 nights", audience: "Night managers" },
  { id: "doors", title: "Doors left open", detail: "Security · LinkedIn", trail: "3 sites", audience: "Site leads" },
  { id: "queues", title: "Queues at the counter", detail: "Retail · Forum", trail: "2 stores", audience: "Store managers" },
];

export default function RowsOpen() {
  const [open, setOpen] = useState<string | null>(null);
  const brief = BRIEFS.find((b) => b.id === open);
  return (
    <>
      <Rows label="Briefs" items={BRIEFS.map(({ id, title, detail, trail }) => ({ id, title, detail, trail, onOpen: () => setOpen(id) }))} />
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
