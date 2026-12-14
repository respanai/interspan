import { LineChart } from "interspan/charts";

const days = [
  { day: "2026-12-06", anthropic: 430, openai: 372, google: 495 },
  { day: "2026-12-07", anthropic: 418, openai: 395, google: 530 },
  { day: "2026-12-08", anthropic: 425, openai: 401, google: 545 },
  { day: "2026-12-09", anthropic: 410, openai: 392, google: 540 },
  { day: "2026-12-10", anthropic: 405, openai: 385, google: 528 },
  { day: "2026-12-11", anthropic: 412, openai: 390, google: 520 },
  { day: "2026-12-12", anthropic: 409, openai: 388, google: 521 },
];

export default function LineChartProviders() {
  return (
    <LineChart
      label="Time to first token per day by provider"
      data={days}
      x="day"
      y={[
        { key: "anthropic", name: "Anthropic", brand: "anthropic" },
        { key: "openai", name: "OpenAI", brand: "openai" },
        { key: "google", name: "Google", brand: "google" },
      ]}
      format="duration"
      marks={[{ value: 500, label: "Target" }]}
    />
  );
}
