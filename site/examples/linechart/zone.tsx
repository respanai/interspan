import { LineChart } from "interspan/charts";

const months = [
  { month: "2026-01-01T00:00:00Z", spend: 8200 },
  { month: "2026-02-01T00:00:00Z", spend: 9100 },
  { month: "2026-03-01T00:00:00Z", spend: 8800 },
  { month: "2026-04-01T00:00:00Z", spend: 10400 },
  { month: "2026-05-01T00:00:00Z", spend: 12100 },
  { month: "2026-06-01T00:00:00Z", spend: 11700 },
  { month: "2026-07-01T00:00:00Z", spend: 13900 },
  { month: "2026-08-01T00:00:00Z", spend: 15200 },
];

export default function LineChartZone() {
  return <LineChart label="Spend per month" data={months} x="month" y="spend" format={{ money: "EUR" }} timeZone="UTC" />;
}
