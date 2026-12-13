"use client";
import { useState } from "react";
import { Picker, Row, type PickerRange } from "interspan/pages";

export default function PickerBasic() {
  const [range, setRange] = useState<PickerRange>({ preset: "30d" });
  const [models, setModels] = useState<string[]>([]);
  const [breakdown, setBreakdown] = useState("requests");
  return (
    <Row gap={8}>
      <Picker
        kind="range"
        label="Range"
        hideLabel
        value={range}
        onChange={setRange}
        presets={[
          { value: "24h", label: "Last 24 hours" },
          { value: "7d", label: "Last 7 days" },
          { value: "30d", label: "Last 30 days" },
        ]}
      />
      <Picker
        kind="many"
        label="Models"
        noun="models"
        value={models}
        onChange={setModels}
        options={[
          { value: "span-03", label: "Span-03" },
          { value: "span-02", label: "Span-02" },
          { value: "span-01", label: "Span-01" },
        ]}
      />
      <Picker
        kind="one"
        label="Breakdown"
        value={breakdown}
        onChange={setBreakdown}
        options={[
          { value: "requests", label: "Requests" },
          { value: "cost", label: "Cost" },
          { value: "latency", label: "Latency" },
        ]}
      />
    </Row>
  );
}
