import { Button, Row, Stack, Text } from "interspan/pages";

export default function LayoutStack() {
  return (
    <Stack gap={24}>
      <Stack gap={16}>
        <Text size="heading">Heading</Text>
        <Text size="body" tone="secondary">
          A line of text under it, 16 apart.
        </Text>
      </Stack>
      <Row gap={8} align="center">
        <Button size="small" variant="primary">
          Primary
        </Button>
        <Button size="small" variant="secondary">
          Secondary
        </Button>
      </Row>
    </Stack>
  );
}
