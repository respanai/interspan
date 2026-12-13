"use client";
import { Button, Field, Heading, Stack } from "interspan/pages";

export default function DeleteProject() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Delete project" description="Its streams, datasets and keys go with it. This can't be undone." />
      <Field size="small" label="Type the project name" name="confirm" placeholder="Loading dock" />
      <Button variant="danger">Delete project</Button>
    </Stack>
  );
}
