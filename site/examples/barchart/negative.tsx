import { BarChart } from "interspan/react/charts";

const months = [
  { month: "2026-07-01", added: 42000, lost: -8000 },
  { month: "2026-08-01", added: 51000, lost: -12500 },
  { month: "2026-09-01", added: 38000, lost: -21000 },
  { month: "2026-10-01", added: 64000, lost: -9500 },
  { month: "2026-11-01", added: 71000, lost: -15000 },
  { month: "2026-12-01", added: 58000, lost: -6000 },
];

export default function BarChartNegative() {
  return (
    <BarChart
      label="Revenue added and lost per month"
      data={months}
      x="month"
      y={[
        { key: "added", name: "Added", tone: "success" },
        { key: "lost", name: "Lost", tone: "error" },
      ]}
      format="money"
      size="small"
    />
  );
}
