import { BarChart } from "interspan/react/charts";

const hours = Array.from({ length: 12 }, (_, i) => ({
  hour: `2026-12-12T${String(i * 2).padStart(2, "0")}:00:00`,
  succeeded: 1800 + Math.round(900 * Math.sin(i / 2)) + i * 120,
  failed: i === 7 ? 640 : 40 + ((i * 37) % 90),
}));

export default function BarChartStacked() {
  return (
    <BarChart
      label="Requests every two hours, by outcome"
      data={hours}
      x="hour"
      y={[
        { key: "succeeded", name: "Succeeded" },
        { key: "failed", name: "Failed", tone: "error" },
      ]}
    />
  );
}
