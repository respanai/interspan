import type { Metadata } from "next";
import { Button, Row, Stack, Text } from "interspan/pages";
import { Site } from "@/components/doc";

export const metadata: Metadata = { title: { absolute: "Not found - Interspan" } };

export default function NotFound() {
  return (
    <Site path="/404/" nav={false}>
      <Stack gap={40} as="header">
        <Stack gap={24}>
          <Text as="h1" size="display">
            Not found
          </Text>
          <Text size="lead" tone="secondary">
            No page at this address.
          </Text>
        </Stack>
        <Row gap={8} align="center">
          <Button size="large" variant="primary" href="/pages/">
            Docs
          </Button>
        </Row>
      </Stack>
    </Site>
  );
}
