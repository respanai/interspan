"use client";
import { useState } from "react";
import { Button, Dialog, Table, Text } from "interspan/pages";

const ROWS = Array.from({ length: 24 }, (_, i) => [`Camera ${i + 1}`, `${(i * 7) % 60 + 1} min`, `$${((i + 3) * 0.42).toFixed(2)}`]);

export default function DialogWide() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="small" onClick={() => setOpen(true)}>
        Open streams
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="December streams"
        width="wide"
        actions={
          <Button variant="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <Text size="body" tone="secondary">
          The title and the buttons hold still while the body scrolls.
        </Text>
        <Table label="Streams" columns={[{ name: "Stream" }, { name: "Watched", narrow: true, align: "end" }, { name: "Cost", narrow: true, align: "end" }]} rows={ROWS} />
      </Dialog>
    </>
  );
}
