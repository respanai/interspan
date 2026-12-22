import { LineChart } from "interspan/charts";

const months = [
  { month: "2026-03-01", revenue: 41000 },
  { month: "2026-04-01", revenue: 46500 },
  { month: "2026-05-01", revenue: 45200 },
  { month: "2026-06-01", revenue: 53800 },
  { month: "2026-07-01", revenue: 60100 },
  { month: "2026-08-01", revenue: 63400 },
  { month: "2026-09-01", expected: 69200, p10: 65800, p90: 73100 },
  { month: "2026-10-01", expected: 74600, p10: 67900, p90: 82300 },
  { month: "2026-11-01", expected: 80300, p10: 69700, p90: 92400 },
];

export default function LineChartForecast() {
  return <LineChart label="Revenue per month" data={months} x="month" y={[{ key: "revenue", name: "Revenue", forecast: "expected", range: ["p10", "p90"] }]} format="money" />;
}
