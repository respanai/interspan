"use client";
import { useState } from "react";
import { Picker, Stack } from "interspan/pages";
import { Heatmap } from "interspan/charts";

const start = Date.parse("2025-03-01");

const days = Array.from({ length: 730 }, (_, i) => {
  const at = new Date(start + i * 86_400_000);
  const isWeekend = at.getUTCDay() % 6 === 0;
  return { day: at.toISOString().slice(0, 10), value: isWeekend ? 0 : (i * 37) % 23 };
});

export default function HeatmapYear() {
  const [year, setYear] = useState("last");
  return (
    <Stack gap={24}>
      <Picker
        kind="one"
        label="Year"
        hideLabel
        value={year}
        onChange={setYear}
        options={[{ value: "last", label: "Last 12 months" }, ...["2027", "2026", "2025"].map((value) => ({ value, label: value }))]}
      />
      <Heatmap label="Messages each day" by="day" data={days} year={year === "last" ? undefined : Number(year)} partial />
    </Stack>
  );
}
