"use client";
import { Heading, Stack, Tabs } from "interspan/react";
import { LineChart } from "interspan/react/charts";
import { useBeatValue, type PieceProps } from "./beat";

const RANGES = {
  "24h": [
    { at: "2026-12-12T00:00", requests: 1210, previous: 1040 },
    { at: "2026-12-12T03:00", requests: 860, previous: 790 },
    { at: "2026-12-12T06:00", requests: 940, previous: 1010 },
    { at: "2026-12-12T09:00", requests: 2380, previous: 1920 },
    { at: "2026-12-12T12:00", requests: 2910, previous: 2440 },
    { at: "2026-12-12T15:00", requests: 3120, previous: 2610 },
    { at: "2026-12-12T18:00", requests: 2460, previous: 2280 },
    { at: "2026-12-12T21:00", requests: 1730, previous: 1510 },
  ],
  "7d": [
    { at: "2026-12-06", requests: 28400, previous: 24100 },
    { at: "2026-12-07", requests: 26100, previous: 22800 },
    { at: "2026-12-08", requests: 38900, previous: 31200 },
    { at: "2026-12-09", requests: 42300, previous: 33900 },
    { at: "2026-12-10", requests: 44800, previous: 35400 },
    { at: "2026-12-11", requests: 43100, previous: 36100 },
    { at: "2026-12-12", requests: 48200, previous: 37800 },
  ],
  "30d": Array.from({ length: 30 }, (_, i) => ({
    at: new Date(Date.UTC(2026, 10, 13 + i)).toISOString().slice(0, 10),
    requests: Math.round(24000 + i * 720 + Math.sin(i * 1.3) * 4200 + (i % 7 >= 5 ? -6000 : 0)),
    previous: Math.round(21000 + i * 540 + Math.sin(i * 1.3 + 0.6) * 3600 + (i % 7 >= 5 ? -5200 : 0)),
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
          content: (
            <LineChart label={`Requests, last ${r}`} data={RANGES[r]} x="at" y={[{ key: "requests", name: "", previous: "previous" }]} />
          ),
        }))}
      />
    </Stack>
  );
}
