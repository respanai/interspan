import { Heatmap } from "interspan/charts";

const start = Date.parse("2026-01-01");

const days = Array.from({ length: 364 }, (_, i) => {
  const at = new Date(start + i * 86_400_000);
  const isWeekend = at.getUTCDay() % 6 === 0;
  const isOff = (i > 185 && i < 199) || i > 356;
  const value = isWeekend || isOff ? 0 : (i * 37) % 23;
  return { day: at.toISOString().slice(0, 10), value, off: isOff ? "Out of office" : undefined };
});

export default function HeatmapOff() {
  return <Heatmap label="Messages each day" by="day" data={days} />;
}
