"use client";
import { Row, Segmented, Stack, Text, Time, TimeZone } from "interspan/pages";
import { useState } from "react";

export default function TimeInZone() {
  const [zone, setZone] = useState("UTC");
  return (
    <Stack gap={24}>
      <Row>
        <Segmented
          label="Time zone"
          value={zone}
          onChange={setZone}
          options={[
            { value: "UTC", label: "UTC" },
            { value: "Asia/Kolkata", label: "India" },
          ]}
        />
      </Row>
      <TimeZone name={zone}>
        <Text size="body">
          Deployed <Time value="2025-11-03T18:56:00Z" format="moment" />. Renews <Time value="2027-03-01" format="day" />.
        </Text>
      </TimeZone>
    </Stack>
  );
}
