"use client";
import { useState } from "react";
import { ChartPanel } from "interspan/charts";
import { Segmented } from "interspan/pages";

const DAYS = Array.from({ length: 28 }, (_, i) => ({
  day: `2026-11-${String(i + 1).padStart(2, "0")}`,
  anthropic: 900 + Math.round(260 * Math.sin(i / 4)) + i * 14,
  openai: 560 + Math.round(140 * Math.cos(i / 3)) + i * 6,
}));

export default function ChartPanelBasic() {
  const [kind, setKind] = useState("line");
  return (
    <ChartPanel
      id="spend"
      name="Spend by provider"
      help="What each provider was paid, before credits."
      value={DAYS.reduce((sum, day) => sum + day.anthropic + day.openai, 0)}
      previous={41_200}
      goodWhen="neither"
      note="in 28 days"
      data={DAYS}
      format="money"
      chart={{
        kind: kind === "line" ? "line" : "bar",
        x: "day",
        y: [
          { key: "anthropic", name: "Anthropic", brand: "anthropic" },
          { key: "openai", name: "OpenAI", brand: "openai" },
        ],
      }}
      elsewhere={{ label: "Open in PostHog", href: "#posthog" }}
      controls={<Segmented label="Draw as" options={[{ value: "line", label: "Lines" }, { value: "bar", label: "Bars" }]} value={kind} onChange={setKind} />}
    />
  );
}
