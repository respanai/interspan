"use client";
import { useState } from "react";
import { Button, Dialog } from "interspan/pages";

export default function DialogSecret() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        Show new key
      </Button>
      <Dialog
        kind="secret"
        open={open}
        onClose={() => setOpen(false)}
        title="Your new key"
        secret="sk_live_4f9c2a7e81b6d03f5a9e"
        note="Copy it now. It is not shown again."
      />
    </>
  );
}
