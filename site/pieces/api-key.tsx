"use client";
import { Button, Checkbox, Field, Heading, Select, Stack } from "interspan/react";

export default function ApiKey() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Stack gap={24}>
        <Heading size="heading" title="Create an API key" description="Shown once. Keep it somewhere safe." />
        <Field size="small" label="Name" name="name" placeholder="Production" />
        <Select
          size="small"
          label="Expires"
          name="expires"
          defaultValue="90"
          options={[
            { value: "30", label: "In 30 days" },
            { value: "90", label: "In 90 days" },
            { value: "never", label: "Never" },
          ]}
        />
        <Checkbox label="Read-only" name="readonly" />
        <Button variant="primary" type="submit" fullWidth>
          Create key
        </Button>
      </Stack>
    </form>
  );
}
