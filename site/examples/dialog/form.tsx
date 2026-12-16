"use client";
import { useState } from "react";
import { Button, Dialog, Field, FieldError } from "interspan/pages";

export default function DialogForm() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="primary" onClick={() => setOpen(true)}>
        Create key
      </Button>
      <Dialog
        kind="form"
        open={open}
        onClose={() => setOpen(false)}
        title="Create key"
        submitLabel="Create"
        onSubmit={async (data) => {
          await new Promise((done) => setTimeout(done, 600));
          if (!String(data.get("name")).trim()) throw new FieldError({ name: "Give the key a name." });
        }}
      >
        <Field label="Name" name="name" placeholder="Production" />
      </Dialog>
    </>
  );
}
