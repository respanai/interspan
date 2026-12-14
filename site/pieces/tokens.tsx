import { Heading, Stack } from "interspan/react";
import { AreaChart } from "interspan/react/charts";

const DAYS = Array.from({ length: 14 }, (_, i) => ({
  day: new Date(Date.UTC(2026, 10, 29 + i)).toISOString().slice(0, 10),
  input: Math.round(1800000 + i * 52000 + Math.sin(i) * 160000),
  output: Math.round(620000 + i * 18000 + Math.cos(i * 1.4) * 70000),
}));

export default function Tokens() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Tokens" />
      <AreaChart
        label="Tokens per day"
        data={DAYS}
        x="day"
        y={[
          { key: "input", name: "Input" },
          { key: "output", name: "Output" },
        ]}
      />
    </Stack>
  );
}
