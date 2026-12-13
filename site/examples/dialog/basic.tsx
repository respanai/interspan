"use client";
import { useState } from "react";
import { Button, Dialog, Field, Stack } from "interspan/pages";

export default function DialogBasic() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="primary" onClick={() => setOpen(true)}>
        Open dialog
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Dialog title">
        <Stack gap={24}>
          <Field size="large" label="Email" name="email" type="email" placeholder="name@example.com" />
          <Button size="large" variant="primary" fullWidth onClick={() => setOpen(false)}>
            Confirm
          </Button>
        </Stack>
      </Dialog>
    </>
  );
}
