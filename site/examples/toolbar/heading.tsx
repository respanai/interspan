"use client";
import { useState } from "react";
import { Button, ControlColumn, Heading, Picker } from "interspan/pages";

const RANGES = [
  { value: "1d", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

export default function ToolbarHeading() {
  const [range, setRange] = useState("30d");
  return (
    <Heading
      title="Usage"
      actions={
        <>
          <Button size="small" variant="secondary">Set alert</Button>
          <ControlColumn>
            <Picker kind="one" label="Time range" hideLabel value={range} onChange={setRange} options={RANGES} />
            <Button size="small" label="Refresh" variant="secondary" icon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9L13.5 5.7M13.5 2v3.7H9.8" /></svg>} />
          </ControlColumn>
        </>
      }
    />
  );
}
