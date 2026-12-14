import { BarChart } from "interspan/react/charts";

const models = [
  { model: "claude-opus-5-5", cost: 18420 },
  { model: "gpt-5.2", cost: 12960 },
  { model: "gemini-3-pro", cost: 8310 },
  { model: "claude-sonnet-5-5", cost: 6280 },
  { model: "llama-4-405b", cost: 2140 },
];

export default function BarChartHorizontal() {
  return <BarChart label="Cost by model, this month" data={models} x="model" y="cost" format="money" horizontal />;
}
