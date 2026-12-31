import { Heatmap } from "interspan/charts";

const start = Date.parse("2026-01-01");

const days = Array.from({ length: 364 }, (_, i) => {
  const at = new Date(start + i * 86_400_000);
  const isWeekend = at.getUTCDay() % 6 === 0;
  const messages = isWeekend ? 0 : (i * 37) % 23;
  const commits = isWeekend ? 0 : (i * 13) % 7;
  return { day: at.toISOString().slice(0, 10), value: messages + commits, messages, commits };
});

export default function HeatmapParts() {
  return (
    <Heatmap
      label="Activity"
      by="day"
      data={days}
      parts={[
        { key: "messages", name: "Messages to agents" },
        { key: "commits", name: "Commits" },
      ]}
    />
  );
}
