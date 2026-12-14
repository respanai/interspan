import { BarChart } from "interspan/react/charts";

const days = [
  { day: "2026-12-01", cost: 412.5 },
  { day: "2026-12-02", cost: 468.2 },
  { day: "2026-12-03", cost: 451.9 },
  { day: "2026-12-04", cost: 502.3 },
  { day: "2026-12-05", cost: 538.7 },
  { day: "2026-12-06", cost: 341.2 },
  { day: "2026-12-07", cost: 318.4 },
  { day: "2026-12-08", cost: 520.6 },
  { day: "2026-12-09", cost: 566.1 },
  { day: "2026-12-10", cost: 590.4 },
  { day: "2026-12-11", cost: 571.8 },
  { day: "2026-12-12", cost: 244.9 },
];

export default function BarChartBasic() {
  return <BarChart label="Cost per day" data={days} x="day" y="cost" format="money" partial marks={[{ value: 500, label: "Budget" }]} />;
}
