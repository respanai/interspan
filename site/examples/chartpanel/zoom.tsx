"use client";
import { useState } from "react";
import { ChartPanel } from "interspan/charts";

const requests = [320, 310, 340, 390, 420, 610, 940, 880, 560, 430, 410, 380, 360, 400, 450, 470, 440, 420, 390, 370];
const days = requests.map((count, i) => ({ day: `2026-09-${String(i + 1).padStart(2, "0")}`, count: count * 1000 }));

export default function ChartPanelZoom() {
  const [shown, setShown] = useState(days);
  return (
    <ChartPanel
      name="Requests"
      data={shown}
      chart={{ kind: "line", x: "day", y: "count", size: "small", onZoom: (from, to) => setShown(days.filter((d) => d.day >= from.day && d.day <= to.day)) }}
      onResetZoom={shown === days ? undefined : () => setShown(days)}
    />
  );
}
