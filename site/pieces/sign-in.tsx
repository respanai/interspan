"use client";
import { Button, Field, Heading, Stack } from "interspan/react";

export default function SignIn() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Stack gap={24}>
        <Heading size="heading" title="Sign in" description="Use your work email." />
        <Field size="small" label="Email" name="email" type="email" placeholder="name@company.com" />
        <Field size="small" label="Password" name="password" type="password" />
        <Button variant="primary" type="submit" fullWidth>
          Sign in
        </Button>
      </Stack>
    </form>
  );
}
