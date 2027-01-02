import { Heatmap } from "interspan/charts";

const days = [
  { day: "2026-12-28", value: 2.5, messages: 34, commits: 7 },
  { day: "2026-12-29", value: 1.2, messages: 19, commits: 2 },
  { day: "2026-12-30", value: 4, messages: 52, commits: 11 },
  { day: "2026-12-31", value: 0.6, messages: 12, commits: 0 },
  { day: "2027-01-01", value: 0, messages: 0, commits: 0, off: "New Year’s Day" },
  { day: "2027-01-02", value: 0.3, messages: 6, commits: 0 },
];

export default function HeatmapWeek() {
  return <Heatmap label="Activity this week" by="week" data={days} parts={[{ key: "messages", name: "Messages" }, { key: "commits", name: "Commits" }]} standard={4} partial />;
}
