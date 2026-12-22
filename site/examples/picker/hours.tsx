"use client";
import { useState } from "react";
import { Picker, type PickerRange } from "interspan/pages";

const DAY = 24 * 60 * 60 * 1000;

export default function PickerHours() {
  const [range, setRange] = useState<PickerRange>({ from: "2026-12-12T14:00", to: "2026-12-13T09:30" });
  return (
    <Picker
      kind="range"
      label="Range"
      hideLabel
      by="hour"
      zone="UTC"
      value={range}
      onChange={setRange}
      latest="2026-12-15"
      validate={({ from, to }) => (Date.parse(to) - Date.parse(from) > 7 * DAY ? "7 days at most" : null)}
      presets={[
        { value: "1h", label: "Last hour" },
        { value: "24h", label: "Last 24 hours" },
        { value: "7d", label: "Last 7 days" },
      ]}
    />
  );
}
