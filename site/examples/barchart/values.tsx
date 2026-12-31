import { BarChart } from "interspan/charts";

const models = [
  { model: "claude-opus-5-5", logo: "anthropic", cost: 18420 },
  { model: "gpt-5.2", logo: "openai", cost: 12960 },
  { model: "gemini-3-pro", logo: "google", cost: 8310 },
  { model: "claude-sonnet-5-5", logo: "anthropic", cost: 6280 },
  { model: "llama-4-405b", logo: "meta", cost: 840 },
] as const;

export default function BarChartValues() {
  return <BarChart label="Cost by model, this month" data={models} x="model" y="cost" logo="logo" format="money" horizontal values />;
}
