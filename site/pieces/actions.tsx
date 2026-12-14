"use client";
import { Button, Menu, Row, SplitButton, Stack, Text } from "interspan/react";

const noop = () => {};

/** Every kind of action, side by side. */
export default function Actions() {
  return (
    <Stack gap={24}>
      <Text as="h3" size="heading">
        Deploy
      </Text>
      <Row gap={8}>
        <Button variant="primary">Deploy</Button>
        <Button>Preview</Button>
        <Button variant="plain">Cancel</Button>
      </Row>
      <Row gap={8}>
        <SplitButton
          label="More ways to share"
          copy="https://respan.ai/s/7Hk2"
          items={[
            { name: "Copy as Markdown", onSelect: noop },
            { name: "Open in a new tab", onSelect: noop },
          ]}
        >
          Copy link
        </SplitButton>
        <Menu
          label="More"
          items={[
            { name: "Rename", onSelect: noop },
            { name: "Duplicate", onSelect: noop },
            { name: "Archive", onSelect: noop },
          ]}
        />
      </Row>
    </Stack>
  );
}
