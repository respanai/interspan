"use client";
import { useState } from "react";
import { Stack, Switch } from "interspan/pages";

export default function SwitchSettings() {
  const [hasAnalytics, setHasAnalytics] = useState(true);
  const [hasMarketing, setHasMarketing] = useState(false);
  return (
    <Stack gap={4}>
      <Switch label="Needed to sign in and keep the site working" checked disabled onChange={() => {}} />
      <Switch label="Analytics, to see which pages are read" checked={hasAnalytics} onChange={setHasAnalytics} />
      <Switch label="Marketing, to measure ads on other sites" checked={hasMarketing} onChange={setHasMarketing} />
    </Stack>
  );
}
