"use client";
import { useState } from "react";
import { Button, Dialog, Field, Picker, Popover, Row, Text } from "interspan/pages";

export default function PopoverDialog() {
  const [open, setOpen] = useState(false);
  const [window, setWindow] = useState("day");
  return (
    <>
      <Button onClick={() => setOpen(true)}>New alert</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="New alert"
        actions={<Button variant="primary" onClick={() => setOpen(false)}>Create</Button>}
      >
        <Field label="Name" name="name" placeholder="Spend over budget" />
        <Row gap={8}>
          <Popover label="Threshold">
            <Field label="Spend" name="spend" unit={{ text: "$", side: "before" }} defaultValue="500" inputMode="decimal" />
            <Picker
              kind="one"
              label="Every"
              value={window}
              onChange={setWindow}
              options={[
                { value: "hour", label: "Hour" },
                { value: "day", label: "Day" },
                { value: "month", label: "Month" },
              ]}
            />
            <Text size="label" tone="secondary">Checked every 5 minutes.</Text>
          </Popover>
        </Row>
      </Dialog>
    </>
  );
}
