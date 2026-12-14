import { LineChart } from "interspan/react/charts";

const hours = Array.from({ length: 24 }, (_, h) => ({
  hour: `2026-12-12T${String(h).padStart(2, "0")}:00:00`,
  cost: Math.round((40 + 30 * Math.sin((h - 9) / 4) + h * 1.5) * 100) / 100,
  lastWeek: Math.round((36 + 26 * Math.sin((h - 8) / 4) + h) * 100) / 100,
}));

export default function LineChartCompare() {
  return (
    <LineChart
      label="Cost per hour, against last week"
      data={hours}
      x="hour"
      y={[{ key: "cost", name: "Cost", previous: "lastWeek" }]}
      format="money"
      partial
    />
  );
}
