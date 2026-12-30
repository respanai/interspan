import { Heatmap } from "interspan/charts";

const hours = Array.from({ length: 168 }, (_, i) => {
  const weekday = Math.floor(i / 24);
  const hour = i % 24;
  const awake = Math.max(0, Math.sin(((hour - 7) / 16) * Math.PI));
  const quiet = weekday % 6 === 0 ? 0.2 : 1;
  return { weekday, hour, value: hour < 7 ? 0 : Math.round(awake * quiet * (24 + ((i * 29) % 17))) };
});

export default function HeatmapHours() {
  return <Heatmap label="Messages by hour of the week" by="hour" data={hours} timeZone="America/Los_Angeles" />;
}
