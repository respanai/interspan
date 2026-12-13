"use client";
import { useState } from "react";
import { Button, Cell, Dialog, Field, Grid, Page, Row, Stack, Text } from "interspan/pages";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  return (
    <Page brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#home", label: "Tidewater" }} home="#home">
      {/* One narrow column in the middle: as wide as an email address needs. */}
      <Grid columns={3}>
        <Cell span={1} start={2}>
          <Stack gap={40}>
            <Stack gap={24}>
              <Text as="h1" size="title">
                Sign in
              </Text>
              <Text size="body" tone="secondary">
                Use the email you signed up with.
              </Text>
            </Stack>
            <Stack gap={24}>
              <Field size="large" label="Email" name="email" type="email" placeholder="name@example.com" value={email} onChange={setEmail} />
              <Field size="large" label="Password" name="password" type="password" />
              <Button size="large" variant="primary" fullWidth>
                Continue
              </Button>
              <Row>
                <Button size="small" variant="plain" onClick={() => setIsForgotOpen(true)}>
                  Forgot password
                </Button>
              </Row>
            </Stack>
          </Stack>
          <Dialog open={isForgotOpen} onClose={() => setIsForgotOpen(false)} title="Reset your password">
            <Stack gap={24}>
              <Text size="body" tone="secondary">
                A link goes to {email || "your email"}. It expires in an hour.
              </Text>
              <Button size="large" variant="primary" onClick={() => setIsForgotOpen(false)}>
                Send link
              </Button>
            </Stack>
          </Dialog>
        </Cell>
      </Grid>
    </Page>
  );
}
