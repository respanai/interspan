"use client";
import { useState } from "react";
import { Badge, Button, Checkbox, Controls, Field, Row, Segmented, Stack, Switch } from "interspan/pages";

export default function ButtonRound() {
  const [plan, setPlan] = useState("monthly");
  const [isYearly, setIsYearly] = useState(true);
  return (
    <div data-shape="round">
      <Stack gap={24}>
        <Controls size="small">
          <Field label="Email" name="email" type="email" placeholder="name@example.com" />
          <Button variant="primary">Join</Button>
          <Button variant="secondary">Book a demo</Button>
        </Controls>
        <Segmented
          label="Billing"
          value={plan}
          onChange={setPlan}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
          ]}
        />
        <Switch label="Billed yearly" checked={isYearly} onChange={setIsYearly} />
        <Checkbox label="Send me research notes" name="notes" />
        <Row>
          <Badge tone="neutral">New</Badge>
        </Row>
      </Stack>
    </div>
  );
}
