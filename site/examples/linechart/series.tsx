import { LineChart } from "interspan/react/charts";

const days = [
  { day: "2026-12-06", p50: 420, p90: 1180, p99: 2650 },
  { day: "2026-12-07", p50: 410, p90: 1090, p99: 2380 },
  { day: "2026-12-08", p50: 460, p90: 1320, p99: 3120 },
  { day: "2026-12-09", p50: 450, p90: 1250, p99: 2840 },
  { day: "2026-12-10", p50: 430, p90: 1210, p99: 2710 },
  { day: "2026-12-11", p50: 470, p90: 1400, p99: 3380 },
  { day: "2026-12-12", p50: 440, p90: 1260, p99: 2900 },
];

export default function LineChartSeries() {
  return (
    <LineChart
      label="Latency per day"
      data={days}
      x="day"
      y={[
        { key: "p99", name: "p99" },
        { key: "p90", name: "p90" },
        { key: "p50", name: "p50" },
      ]}
      format="duration"
      marks={[{ value: 3000, label: "Target", tone: "warning" }]}
    />
  );
}
