import { LineChart } from "interspan/charts";

const days = [
  { day: "2026-12-06", chat: 18400, video: 9200, embeddings: 6100 },
  { day: "2026-12-07", chat: 17900, video: 10400, embeddings: 5900 },
  { day: "2026-12-08", chat: 21300, video: 12100, embeddings: 6400 },
  { day: "2026-12-09", chat: 22800, video: 13900, embeddings: 6200 },
  { day: "2026-12-10", chat: 21900, video: 15200, embeddings: 6800 },
  { day: "2026-12-11", chat: 24100, video: 17800, embeddings: 7100 },
  { day: "2026-12-12", chat: 23600, video: 19400, embeddings: 6900 },
];

export default function LineChartSeries() {
  return (
    <LineChart
      label="Requests per day by route"
      data={days}
      x="day"
      y={[
        { key: "chat", name: "Chat" },
        { key: "video", name: "Video" },
        { key: "embeddings", name: "Embeddings" },
      ]}
    />
  );
}
