import { Heatmap } from "interspan/charts";

const DAY = 86_400_000;
const today = Date.parse("2026-12-30");

const days = Array.from({ length: 365 }, (_, i) => {
  const at = new Date(today - (364 - i) * DAY);
  const isWeekend = at.getUTCDay() % 6 === 0;
  const isAway = i > 170 && i < 182;
  const busy = 6 + 5 * Math.sin(i / 23) + ((i * 37) % 11) - ((i * 13) % 7);
  return { day: at.toISOString().slice(0, 10), value: isAway ? 0 : Math.max(0, Math.round(isWeekend ? busy / 4 - 1 : busy)) };
});

export default function HeatmapBasic() {
  return <Heatmap label="Pull requests merged each day" by="day" data={days} partial />;
}
