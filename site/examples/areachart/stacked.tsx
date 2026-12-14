import { AreaChart } from "interspan/react/charts";

const days = [
  { day: "2026-12-06", input: 8.2e6, output: 2.1e6, cached: 3.4e6 },
  { day: "2026-12-07", input: 7.6e6, output: 1.9e6, cached: 3.9e6 },
  { day: "2026-12-08", input: 11.4e6, output: 2.8e6, cached: 4.6e6 },
  { day: "2026-12-09", input: 12.1e6, output: 3.2e6, cached: 5.8e6 },
  { day: "2026-12-10", input: 12.8e6, output: 3.1e6, cached: 6.4e6 },
  { day: "2026-12-11", input: 13.5e6, output: 3.6e6, cached: 7.2e6 },
  { day: "2026-12-12", input: 14.2e6, output: 3.8e6, cached: 8.1e6 },
];

export default function AreaChartStacked() {
  return (
    <AreaChart
      label="Tokens per day, by kind"
      data={days}
      x="day"
      y={[
        { key: "input", name: "Input" },
        { key: "cached", name: "Cached" },
        { key: "output", name: "Output" },
      ]}
    />
  );
}
