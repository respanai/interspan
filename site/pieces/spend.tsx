import { Heading, Stack } from "interspan/react";
import { BarChart } from "interspan/react/charts";
import type { PieceProps } from "./beat";

const DAYS = [
  { day: "2026-12-06", span: 188, claude: 151, gemini: 73 },
  { day: "2026-12-07", span: 164, claude: 139, gemini: 65 },
  { day: "2026-12-08", span: 291, claude: 212, gemini: 101 },
  { day: "2026-12-09", span: 318, claude: 226, gemini: 111 },
  { day: "2026-12-10", span: 344, claude: 241, gemini: 117 },
  { day: "2026-12-11", span: 329, claude: 228, gemini: 114 },
];

/** Spend per day by model against the daily budget. Today is still running: its bar grows beat by beat, drawn lighter. */
export default function Spend({ beat }: PieceProps) {
  const share = 0.35 + (beat % 6) * 0.13;
  const today = { day: "2026-12-12", span: Math.round(352 * share), claude: Math.round(246 * share), gemini: Math.round(121 * share) };
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Spend per day" />
      <BarChart
        label="Spend per day by model"
        data={[...DAYS, today]}
        x="day"
        y={[
          { key: "span", name: "span-02" },
          { key: "claude", name: "claude-opus-5-5" },
          { key: "gemini", name: "gemini-3-pro" },
        ]}
        format="money"
        marks={[{ value: 700, label: "Budget", tone: "warning" }]}
        partial
      />
    </Stack>
  );
}
