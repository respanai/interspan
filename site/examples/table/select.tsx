"use client";
import { useState } from "react";
import { Button, Row, Stack, Table, Text } from "interspan/pages";

const KEYS = [
  { id: "live", name: "Production", used: "2 min ago", spend: 412.4 },
  { id: "stage", name: "Staging", used: "Yesterday", spend: 38.12 },
  { id: "ci", name: "CI", used: "Dec 18", spend: 9.75 },
  { id: "demo", name: "Demo", used: "Nov 30", spend: 0.42 },
];

export default function TableSelect() {
  const [selected, setSelected] = useState(["stage", "ci"]);
  return (
    <Stack>
      <Row>
        <Button size="small" disabled={selected.length === 0} onClick={() => setSelected([])}>
          Turn off
        </Button>
        <Text size="label" tone="secondary">
          {selected.length} of {KEYS.length}
        </Text>
      </Row>
      <Table
        label="API keys"
        selection={{ selected, onChange: setSelected }}
        columns={[{ name: "Key" }, { name: "Last used", tone: "secondary" }, { name: "Spend", align: "end" }]}
        rows={KEYS.map((key) => ({ id: key.id, cells: [key.name, key.used, `$${key.spend.toFixed(2)}`] }))}
        footer={["Total", null, `$${KEYS.reduce((sum, key) => sum + key.spend, 0).toFixed(2)}`]}
      />
    </Stack>
  );
}
