"use client";
import { useState } from "react";
import { Button, Dialog, Field, Stack } from "@respan/paper";

/** The Dialog example: the page owns the open state. */
export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="primary" onClick={() => setOpen(true)}>
        Join waitlist
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Join the Span-03 waitlist">
        <Stack gap={24}>
          <Field label="Email" name="email" type="email" placeholder="you@company.com" autoComplete="email" />
          <Button size="large" variant="primary" fullWidth onClick={() => setOpen(false)}>
            Join waitlist
          </Button>
        </Stack>
      </Dialog>
    </>
  );
}
