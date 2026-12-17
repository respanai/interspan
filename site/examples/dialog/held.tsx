"use client";
import { useState } from "react";
import { Button, Dialog, Text } from "interspan/pages";

export default function DialogHeld() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        Sign in without access
      </Button>
      <Dialog
        kind="held"
        open={open}
        title="Span-03 is in early access"
        actions={
          <>
            <Button variant="primary" onClick={() => setOpen(false)}>
              Join the waitlist
            </Button>
            <Button variant="plain" onClick={() => setOpen(false)}>
              Sign out
            </Button>
          </>
        }
      >
        <Text size="body" tone="secondary">
          This account can't use the app yet. Join the waitlist and we'll write when it opens.
        </Text>
      </Dialog>
    </>
  );
}
