"use client";
import { Button, Heading, RadioGroup, Stack } from "interspan/react";

export default function Region() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Data region" description="Where requests are stored. You can move later." />
      <RadioGroup
        label="Region"
        name="region"
        defaultValue="us-east"
        options={[
          { value: "us-east", label: "US East, Virginia" },
          { value: "eu-west", label: "EU West, Frankfurt" },
          { value: "ap-northeast", label: "Asia Pacific, Tokyo" },
        ]}
      />
      <Button variant="primary">Save region</Button>
    </Stack>
  );
}
