"use client";
import { useState } from "react";
import { Field, Picker, Row, Stack, type PickerRange } from "interspan/pages";

export default function Filters() {
  const [range, setRange] = useState<PickerRange>({ preset: "7d" });
  const [models, setModels] = useState<string[]>(["span-02"]);
  const [status, setStatus] = useState("");
  return (
    <Stack gap={8}>
      <Field size="small" label="Search logs" hideLabel name="q" type="search" placeholder="Search logs" />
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
            { value: "span-02", label: "span-02" },
            { value: "claude-opus-5-5", label: "claude-opus-5-5" },
            { value: "gemini-3-pro", label: "gemini-3-pro" },
          ]}
        />
        <Picker
          kind="one"
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "", label: "Any status" },
            { value: "ok", label: "Succeeded" },
            { value: "error", label: "Failed" },
          ]}
        />
      </Row>
    </Stack>
  );
}
