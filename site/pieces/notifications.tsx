"use client";
import { Checkbox, Heading, Stack } from "interspan/react";

export default function Notifications() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Email me when" />
      <Stack gap={16}>
        <Checkbox label="A request fails" name="fails" defaultChecked />
        <Checkbox label="Spend passes the limit" name="spend" defaultChecked />
        <Checkbox label="A teammate joins" name="joins" />
        <Checkbox label="The weekly summary is ready" name="weekly" />
      </Stack>
    </Stack>
  );
}
