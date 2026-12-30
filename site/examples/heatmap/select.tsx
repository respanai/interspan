"use client";
import { useState } from "react";
import { Stack, Text } from "interspan/pages";
import { Heatmap } from "interspan/charts";

const start = Date.parse("2026-07-01");

const days = Array.from({ length: 183 }, (_, i) => ({
  day: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
  value: i % 7 === 3 || i % 7 === 4 ? 0 : ((i * 7919) % 97) * 1.9,
  runs: (i * 31) % 40,
}));

export default function HeatmapSelect() {
  const [chosen, setChosen] = useState(days[182]);
  return (
    <Stack gap={24}>
      <Heatmap label="Spend each day" by="day" data={days} format="money" onSelect={setChosen} />
      <Text size="label" tone="secondary">
        {chosen ? `${chosen.day}: ${chosen.runs} runs` : "Choose a day"}
      </Text>
    </Stack>
  );
}
