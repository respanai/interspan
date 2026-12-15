"use client";
import { useState } from "react";
import { Cell, Grid, Page, Picker, Row, Stack, Table, Text, type PickerRange } from "interspan/pages";
import { LineChart, Stat } from "interspan/charts";

const days = [
  { day: "2026-12-01", requests: 31200 },
  { day: "2026-12-02", requests: 33900 },
  { day: "2026-12-03", requests: 32400 },
  { day: "2026-12-04", requests: 36800 },
  { day: "2026-12-05", requests: 41200 },
  { day: "2026-12-06", requests: 28400 },
  { day: "2026-12-07", requests: 26100 },
  { day: "2026-12-08", requests: 38900 },
  { day: "2026-12-09", requests: 42300 },
  { day: "2026-12-10", requests: 44800 },
  { day: "2026-12-11", requests: 43100 },
  { day: "2026-12-12", requests: 48200 },
];

const NAV = [
  { name: "Workspace", items: [{ name: "Overview", href: "#overview" }, { name: "Streams", href: "#streams" }, { name: "Questions", href: "#questions" }] },
  { name: "Settings", items: [{ name: "Keys", href: "#keys" }, { name: "Billing", href: "#billing" }, { name: "Members", href: "#members" }] },
];

export default function Dashboard() {
  const [range, setRange] = useState<PickerRange>({ preset: "30d" });
  const [streams, setStreams] = useState<string[]>([]);
  return (
    <Page layout="app"
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#overview", label: "Tidewater" }}
      home="#overview"
      nav={{ groups: NAV, current: "#overview" }}
    >
      <Stack gap={40}>
        <Stack gap={24}>
          <Text as="h1" size="title">
            Overview
          </Text>
          <Row gap={8}>
            <Picker
              kind="range"
              label="Range"
              hideLabel
              value={range}
              onChange={setRange}
              presets={[
                { value: "24h", label: "Last 24 hours" },
                { value: "7d", label: "Last 7 days" },
                { value: "30d", label: "Last 30 days" },
              ]}
            />
            <Picker
              kind="many"
              label="Streams"
              noun="streams"
              value={streams}
              onChange={setStreams}
              options={[
                { value: "dock", label: "Loading dock" },
                { value: "lobby", label: "Lobby" },
                { value: "lot", label: "Parking lot" },
              ]}
            />
          </Row>
        </Stack>
        <Grid>
          <Cell span={1}>
            <Stat label="Questions" value={48213} previous={41020} trend={[31, 34, 32, 37, 41, 28, 26, 39, 42, 45, 43, 48]} />
          </Cell>
          <Cell span={1}>
            <Stat label="Cost" value={4218.5} previous={3760} format="money" goodWhen="down" />
          </Cell>
          <Cell span={1}>
            <Stat label="Error rate" value={0.0124} previous={0.0201} format="percent" goodWhen="down" />
          </Cell>
          <Cell span={1}>
            <Stat label="Answer time, p90" value={1260} previous={1250} format="duration" goodWhen="down" />
          </Cell>
        </Grid>
        <LineChart label="Questions per day" data={days} x="day" y="requests" />
        <Table
          caption="Busiest streams"
          columns={[{ name: "Stream" }, { name: "Status", tone: "secondary", narrow: true }, { name: "Questions", align: "end" }, { name: "Cost", align: "end" }]}
          rows={[
            ["Loading dock", "Live", "21,480", "$1,862.10"],
            ["Lobby", "Live", "14,902", "$1,301.75"],
            ["Parking lot", "Paused", "8,377", "$731.40"],
            ["Back gate", "Reconnecting", "3,454", "$323.25"],
          ]}
        />
      </Stack>
    </Page>
  );
}
