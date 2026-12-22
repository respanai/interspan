"use client";
import { useState } from "react";
import { Button, Dialog, Field, FieldError, Properties, toast } from "interspan/pages";

export default function DialogChanges() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        Change plan
      </Button>
      <Dialog
        kind="confirm"
        open={open}
        onClose={() => setOpen(false)}
        title="Move Acme to Team?"
        consequence="The new limits apply at once."
        confirmLabel="Move to Team"
        tone="primary"
        onConfirm={async (data) => {
          await new Promise((done) => setTimeout(done, 600));
          if (!String(data.get("invoice")).trim()) throw new FieldError({ invoice: "Give the invoice it is billed on." });
          toast({ tone: "success", title: "Acme is on Team" });
        }}
      >
        <Properties
          items={[
            { name: "Plan", before: "Pro", value: "Team" },
            { name: "Price", before: "$49", value: "$199 a month" },
            { name: "Members", value: "Unlimited" },
          ]}
        />
        <Field label="Invoice" name="invoice" placeholder="INV-1042" />
      </Dialog>
    </>
  );
}
