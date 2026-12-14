"use client";
import { useState } from "react";
import { Button, Cell, Grid, OneTimeCode, Page, Row, Stack, Text } from "interspan/react";

/** The second step of signing in: a six-digit code sent by email, checked as soon as the last digit is in. */
export default function Verify() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  return (
    <Page brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#home", label: "Tidewater" }} home="#home">
      <Grid columns={3}>
        <Cell span={1} start={2}>
          <Stack gap={40}>
            <Stack gap={24}>
              <Text as="h1" size="title">
                Check your email
              </Text>
              <Text size="body" tone="secondary">
                We sent a code to ana@tidewater.dev. It works for ten minutes.
              </Text>
            </Stack>
            <Stack gap={24}>
              <OneTimeCode
                label="Code"
                name="code"
                value={code}
                onChange={(typed) => {
                  setCode(typed);
                  setError(undefined);
                }}
                onComplete={(done) => setError(done === "424242" ? undefined : "That code does not match")}
                error={error}
              />
              <Button size="large" variant="primary" fullWidth>
                Verify
              </Button>
              <Row>
                <Button size="small" variant="plain">
                  Send a new code
                </Button>
              </Row>
            </Stack>
          </Stack>
        </Cell>
      </Grid>
    </Page>
  );
}
