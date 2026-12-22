"use client";
import { useState } from "react";
import { BarChart } from "interspan/charts";
import { Figures, Stack } from "interspan/pages";

const DAYS = [
  { day: "2026-12-16", spend: 41.6, hours: 27.8 },
  { day: "2026-12-17", spend: 50.8, hours: 31.8 },
  { day: "2026-12-18", spend: 48.9, hours: 29.3 },
  { day: "2026-12-19", spend: 20.6, hours: 12.6 },
  { day: "2026-12-20", spend: 17.3, hours: 11 },
  { day: "2026-12-21", spend: 47.1, hours: 30.5 },
  { day: "2026-12-22", spend: 22, hours: 14.4 },
];

export default function FiguresChoose() {
  const [name, setName] = useState("Spend");
  const isSpend = name === "Spend";
  return (
    <Stack>
      <Figures
        label="Chart"
        value={name}
        onChange={setName}
        items={[
          { name: "Spend", value: "$248.30" },
          { name: "Hours of video", value: "157.4" },
        ]}
      />
      <BarChart label={`${name} by day`} data={DAYS} x="day" y={isSpend ? "spend" : "hours"} format={isSpend ? "money" : "count"} partial />
    </Stack>
  );
}
