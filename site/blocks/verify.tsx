"use client";
import { useState } from "react";
import { Button, Heading, Narrow, OneTimeCode, Page, Row, Stack, Text } from "interspan/pages";

/** The second step of signing in: a six-digit code sent by email, checked as soon as the last digit is in. */
export default function Verify() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  return (
    <Page layout="door" brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#home", label: "Tidewater" }} home="#home">
      {/* The same door as signing in: the title, then the code. Narrow and Stack set every gap. */}
      <Narrow>
        <Heading title="Check your email" description="We sent a code to ana@tidewater.dev. It works for ten minutes." />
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
      </Narrow>
    </Page>
  );
}
