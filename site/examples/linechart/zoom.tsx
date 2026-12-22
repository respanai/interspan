"use client";
import { useState } from "react";
import { LineChart } from "interspan/charts";
import { Button, Row, Stack } from "interspan/pages";

const requests = [320, 310, 340, 390, 420, 610, 940, 880, 560, 430, 410, 380, 360, 400, 450, 470, 440, 420, 390, 370];
const days = requests.map((count, i) => ({ day: `2026-09-${String(i + 1).padStart(2, "0")}`, count: count * 1000 }));

export default function LineChartZoom() {
  const [shown, setShown] = useState(days);
  return (
    <Stack gap={24}>
      <LineChart label="Requests per day" data={shown} x="day" y="count" onZoom={(from, to) => setShown(days.filter((d) => d.day >= from.day && d.day <= to.day))} />
      <Row>
        <Button variant="secondary" size="small" disabled={shown === days} onClick={() => setShown(days)}>
          All days
        </Button>
      </Row>
    </Stack>
  );
}
