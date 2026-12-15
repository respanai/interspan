"use client";
import { Button, Field, Form, Heading, Link, Narrow } from "interspan/pages";

export default function FormSignIn() {
  return (
    <Narrow>
      <Heading size="title" title="Sign in" description="Your Respan account works here." />
      <Form
        onSubmit={(e) => e.preventDefault()}
        actions={
          <Button size="large" variant="primary" type="submit" fullWidth>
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
        <Field size="large" label="Email" name="email" type="email" autoComplete="email" />
        <Field size="large" label="Password" name="password" type="password" autoComplete="current-password" />
      </Form>
    </Narrow>
  );
}
