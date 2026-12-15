"use client";
import { useState } from "react";
import { Button, Dialog, Text } from "interspan/pages";

export default function DialogBasic() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="danger" onClick={() => setOpen(true)}>
        Revoke key
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Revoke Production?"
        actions={
          <>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Revoke
            </Button>
            <Button variant="plain" onClick={() => setOpen(false)}>
              Keep it
            </Button>
          </>
        }
      >
        <Text size="body" tone="secondary">
          Apps using it stop working at once.
        </Text>
      </Dialog>
    </>
  );
}
