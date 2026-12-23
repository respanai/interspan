"use client";
import { ChartPanel } from "interspan/charts";
import { Button, Stack } from "interspan/pages";

const chart = { kind: "bar", x: "day", y: "count", size: "small" } as const;
const none: { day: string; count: number }[] = [];

export default function ChartPanelStates() {
  return (
    <Stack gap={40}>
      <ChartPanel name="Signups" data={none} chart={chart} state={{ kind: "empty", message: "No signups in this range", action: <Button>Show 90 days</Button> }} />
      <ChartPanel name="Failed requests" data={none} chart={chart} state={{ kind: "error", message: "PostHog did not answer in 30 seconds", retry: () => {} }} />
    </Stack>
  );
}
