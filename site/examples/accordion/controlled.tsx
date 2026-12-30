"use client";

import { Accordion, Button, Text } from "interspan/pages";
import { useState } from "react";

export default function AccordionControlled() {
  const [open, setOpen] = useState<string[]>(["errors"]);
  const [errors, setErrors] = useState(3);
  const hold = (id: string) => ({
    id,
    open: open.includes(id),
    onOpenChange: (isOpen: boolean) => setOpen(isOpen ? [...open, id] : open.filter((one) => one !== id)),
  });
  return (
    <Accordion
      items={[
        {
          ...hold("errors"),
          name: `Errors (${errors})`,
          content: <Text size="body">Requests that failed today.</Text>,
          end: errors > 0 ? <Button size="small" variant="secondary" onClick={() => setErrors(0)}>Clear</Button> : null,
        },
        { ...hold("spend"), name: "Spend", content: <Text size="body">What this key spent, by model.</Text>, end: "$1.2K" },
        { ...hold("alerts"), name: "Alerts", content: <Text size="body">Who hears about it.</Text>, end: "Off", disabled: true },
      ]}
    />
  );
}
