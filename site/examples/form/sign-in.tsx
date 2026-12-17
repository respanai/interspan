"use client";
import { BrandMark, Button, Field, Form, Heading, Link, Narrow, Separator, Stack } from "interspan/pages";

export default function FormSignIn() {
  return (
    <Narrow>
      <Heading size="title" title="Sign in" description="Your Respan account works here." />
      <Stack gap={24}>
        <Button size="large" leftIcon={<BrandMark name="google" decorative />} fullWidth>
          Continue with Google
        </Button>
        <Separator label="or" />
        <Form
          onSubmit={(e) => e.preventDefault()}
          actions={
            <Button variant="primary" type="submit" fullWidth>
              Continue
            </Button>
          }
          note={
            <>
              New here?{" "}
              <Link variant="inline" href="#signup">
                Create an account
              </Link>
            </>
          }
        >
          <Field label="Email" name="email" type="email" autoComplete="email" />
          <Field label="Password" name="password" type="password" autoComplete="current-password" />
        </Form>
      </Stack>
    </Narrow>
  );
}
