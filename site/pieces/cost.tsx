import { Heading, Stack } from "interspan/react";
import { BarChart } from "interspan/react/charts";

const models = [
  { model: "claude-opus-5-5", cost: 18420 },
  { model: "gpt-5.2", cost: 12960 },
  { model: "gemini-3-pro", cost: 8310 },
  { model: "span-02", cost: 2140 },
];

export default function Cost() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Cost by model" />
      <BarChart label="Cost by model, this month" data={models} x="model" y="cost" format="money" horizontal />
    </Stack>
  );
}
