"use client";
import { Heading, Stack, Tabs } from "interspan/pages";
import { LineChart } from "interspan/charts";
import { useBeatValue, type PieceProps } from "./beat";

const RANGES = {
  "24h": [
    { at: "2026-12-12T00:00", requests: 1210 },
    { at: "2026-12-12T03:00", requests: 860 },
    { at: "2026-12-12T06:00", requests: 940 },
    { at: "2026-12-12T09:00", requests: 2380 },
    { at: "2026-12-12T12:00", requests: 2910 },
    { at: "2026-12-12T15:00", requests: 3120 },
    { at: "2026-12-12T18:00", requests: 2460 },
    { at: "2026-12-12T21:00", requests: 1730 },
  ],
  "7d": [
    { at: "2026-12-06", requests: 28400 },
    { at: "2026-12-07", requests: 26100 },
    { at: "2026-12-08", requests: 38900 },
    { at: "2026-12-09", requests: 42300 },
    { at: "2026-12-10", requests: 44800 },
    { at: "2026-12-11", requests: 43100 },
    { at: "2026-12-12", requests: 48200 },
  ],
  "30d": Array.from({ length: 30 }, (_, i) => ({
    at: new Date(Date.UTC(2026, 10, 13 + i)).toISOString().slice(0, 10),
    requests: Math.round(24000 + i * 720 + Math.sin(i * 1.3) * 4200 + (i % 7 >= 5 ? -6000 : 0)),
  })),
};
type Range = keyof typeof RANGES;
const ORDER: Range[] = ["7d", "24h", "30d"];

/** Requests over time, moving through its ranges on its own. */
export default function Requests({ beat }: PieceProps) {
  const [range, setRange] = useBeatValue<Range>(beat, ORDER);
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Requests" />
      <Tabs
        label="Range"
        variant="switch"
        value={range}
        onValueChange={(v) => setRange(v as Range)}
        tabs={(["24h", "7d", "30d"] as const).map((r) => ({
          name: r,
          content: <LineChart label={`Requests, last ${r}`} data={RANGES[r]} x="at" y="requests" />,
        }))}
      />
    </Stack>
  );
}
