"use client";
import { useState } from "react";
import { Button, Dialog } from "interspan/pages";

export default function DialogBasic() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="danger" onClick={() => setOpen(true)}>
        Revoke key
      </Button>
      <Dialog
        kind="confirm"
        open={open}
        onClose={() => setOpen(false)}
        title="Revoke Production?"
        consequence="Apps using it stop working at once."
        confirmLabel="Revoke"
        tone="danger"
        onConfirm={() => new Promise((done) => setTimeout(done, 600))}
      />
    </>
  );
}
