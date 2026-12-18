"use client";
import { Heading, Segmented, Select, Slider, Stack } from "interspan/pages";
import { useBeatValue, type PieceProps } from "./beat";

/** Settings for a test call, being tried out: the slider and the output move on their own until someone takes over. */
export default function Playground({ beat }: PieceProps) {
  const [temperature, setTemperature] = useBeatValue(beat, [0.7, 1.2, 0.3]);
  const [output, setOutput] = useBeatValue(beat, ["text", "json", "json"]);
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
      <Slider label="Temperature" min={0} max={2} step={0.1} value={temperature} onChange={setTemperature} format="count" />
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
