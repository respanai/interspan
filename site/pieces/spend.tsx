import { Heading, Stack } from "interspan/pages";
import { BarChart } from "interspan/charts";
import type { PieceProps } from "./beat";

const DAYS = [
  { day: "2026-12-06", span: 188, claude: 151, gpt: 73 },
  { day: "2026-12-07", span: 164, claude: 139, gpt: 65 },
  { day: "2026-12-08", span: 291, claude: 212, gpt: 101 },
  { day: "2026-12-09", span: 318, claude: 226, gpt: 111 },
  { day: "2026-12-10", span: 344, claude: 241, gpt: 117 },
  { day: "2026-12-11", span: 329, claude: 228, gpt: 114 },
];

/** Spend per day by model against the daily budget. Today is still running: its bar grows beat by beat, drawn lighter. */
export default function Spend({ beat }: PieceProps) {
  const share = 0.35 + (beat % 6) * 0.13;
  const today = { day: "2026-12-12", span: Math.round(352 * share), claude: Math.round(246 * share), gpt: Math.round(121 * share) };
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Spend per day" />
      <BarChart
        label="Spend per day by model"
        data={[...DAYS, today]}
        x="day"
        y={[
          { key: "span", name: "span-02" },
          { key: "claude", name: "claude-opus-5-5", brand: "anthropic" },
          { key: "gpt", name: "gpt-5.2", brand: "openai" },
        ]}
        format="money"
        marks={[{ value: 700, label: "Budget", tone: "warning" }]}
        partial
      />
    </Stack>
  );
}
