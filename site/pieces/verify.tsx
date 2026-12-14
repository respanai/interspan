import { Button, Heading, OneTimeCode, Stack } from "interspan/react";

export default function Verify() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Check your email" description="We sent a six-digit code to you@company.com." />
      <OneTimeCode label="Code" name="code" />
      <Button variant="plain">Send a new code</Button>
    </Stack>
  );
}
