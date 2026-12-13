"use client";
import { useState } from "react";
import { Heading, Segmented, Select, Slider, Stack } from "interspan/pages";

export default function Playground() {
  const [temperature, setTemperature] = useState(0.7);
  const [output, setOutput] = useState("text");
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Playground" />
      <Select
        size="small"
        label="Model"
        name="model"
        defaultValue="span-02"
        options={[
          { value: "span-02", label: "span-02" },
          { value: "claude-opus-5-5", label: "claude-opus-5-5" },
          { value: "gpt-5.2", label: "gpt-5.2" },
        ]}
      />
      <Slider label="Temperature" min={0} max={2} step={0.1} value={temperature} onChange={setTemperature} />
      <Segmented
        label="Output"
        value={output}
        onChange={setOutput}
        options={[
          { value: "text", label: "Text" },
          { value: "json", label: "JSON" },
        ]}
      />
    </Stack>
  );
}
