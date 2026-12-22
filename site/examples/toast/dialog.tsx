"use client";
import { useState } from "react";
import { Button, Dialog, Text, toast } from "interspan/pages";

export default function ToastDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Webhook</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Webhook"
        actions={
          <>
            <Button variant="primary" onClick={() => setOpen(false)}>Done</Button>
            <Button onClick={() => toast({ tone: "success", title: "Test event delivered", description: "200 in 84 ms" })}>Send test</Button>
          </>
        }
      >
        <Text size="body">Runs on every new incident.</Text>
      </Dialog>
    </>
  );
}
