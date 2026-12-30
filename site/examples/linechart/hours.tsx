import { LineChart } from "interspan/charts";

const requests = [180, 160, 150, 140, 170, 240, 380, 560, 720, 810, 840, 860, 830, 870, 910, 880, 820, 700, 560, 450, 380, 310, 260, 210];
const hours = requests.map((count, i) => ({ hour: `2026-12-12T${String(i).padStart(2, "0")}:00:00Z`, count: count * 1000 }));

export default function LineChartHours() {
  return <LineChart label="Requests per hour" data={hours} x="hour" y="count" timeZone="UTC" />;
}
