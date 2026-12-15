"use client";
import { useState } from "react";
import { Picker, type PickerRange } from "interspan/pages";

export default function PickerRangeExample() {
  const [range, setRange] = useState<PickerRange>({ from: "2026-12-01", to: "2026-12-13" });
  return (
    <Picker
      kind="range"
      label="Range"
      value={range}
      onChange={setRange}
      latest="2026-12-15"
      presets={[
        { value: "24h", label: "Last 24 hours" },
        { value: "7d", label: "Last 7 days" },
        { value: "30d", label: "Last 30 days" },
        { value: "90d", label: "Last 90 days" },
      ]}
    />
  );
}
