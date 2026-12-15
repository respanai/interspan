"use client";
import { useState } from "react";
import { Beside, Properties, Stack, Stepper } from "interspan/pages";
import { BarChart } from "interspan/charts";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function LayoutBeside() {
  const [streams, setStreams] = useState(12);
  const hours = streams * 24;
  return (
    <Beside
      stacked="panel-first"
      panel={
        <Stack gap={24}>
          <Stepper label="Streams" value={streams} onChange={setStreams} min={1} unit="streams" />
          <Properties
            items={[
              { name: "Hours a day", value: hours.toLocaleString("en-US") },
              { name: "A month", value: `$${(hours * 30 * 0.02).toLocaleString("en-US", { maximumFractionDigits: 0 })}`, strong: true },
            ]}
          />
        </Stack>
      }
    >
      <BarChart label="Hours watched a day" data={DAYS.map((d, i) => ({ day: d, hours: Math.round(hours * (0.8 + ((i * 3) % 5) / 10)) }))} x="day" y="hours" />
    </Beside>
  );
}
