"use client";
import { useState } from "react";
import { Button, Dialog, Field, Form, Heading, Narrow, Page, Text } from "interspan/pages";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  return (
    <Page
      layout="app"
      brand={{
        logo: (
          <Text as="span" size="heading">
            Tidewater
          </Text>
        ),
        href: "#home",
        label: "Tidewater",
      }}
      home="#home"
    >
      {/* One task alone in the middle: its title, then the form. Narrow and Form set every gap. */}
      <Narrow>
        <Heading title="Sign in" description="Use the email you signed up with." />
        <Form
          onSubmit={(e) => e.preventDefault()}
          actions={
            <Button size="large" variant="primary" type="submit" fullWidth>
              Continue
            </Button>
          }
          note={
            <Button size="small" variant="plain" onClick={() => setIsForgotOpen(true)}>
              Forgot password
            </Button>
          }
        >
          <Field
            size="large"
            label="Email"
            name="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={setEmail}
          />
          <Field size="large" label="Password" name="password" type="password" />
        </Form>
      </Narrow>
      <Dialog
        open={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        title="Reset your password"
        actions={
          <Button size="large" variant="primary" onClick={() => setIsForgotOpen(false)}>
            Send link
          </Button>
        }
      >
        <Text size="body" tone="secondary">
          A link goes to {email || "your email"}. It expires in an hour.
        </Text>
      </Dialog>
    </Page>
  );
}
