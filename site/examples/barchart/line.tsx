"use client";
import { useState } from "react";
import { BarChart } from "interspan/charts";

const days = [
  { day: "2026-12-06", input: 1240, output: 420, latency: 640 },
  { day: "2026-12-07", input: 980, output: 380, latency: 610 },
  { day: "2026-12-08", input: 1820, output: 610, latency: 720 },
  { day: "2026-12-09", input: 2140, output: 760, latency: 980 },
  { day: "2026-12-10", input: 2060, output: 720, latency: 860 },
  { day: "2026-12-11", input: 2380, output: 840, latency: 790 },
  { day: "2026-12-12", input: 2510, output: 910, latency: 750 },
];

export default function BarChartLine() {
  const [hidden, setHidden] = useState<string[]>([]);
  return (
    <BarChart
      label="Tokens and latency by day"
      data={days}
      x="day"
      y={[
        { key: "input", name: "Input" },
        { key: "output", name: "Output" },
      ]}
      line={{ key: "latency", name: "Latency", format: "duration" }}
      hidden={hidden}
      onHiddenChange={setHidden}
    />
  );
}
