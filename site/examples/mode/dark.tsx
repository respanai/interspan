import { Button, Callout, Row, Stack, Text, Mode } from "interspan/pages";

export default function ModeDark() {
  return (
    <Mode name="dark">
      <Stack gap={24}>
        <Stack gap={16}>
          <Text size="heading">Heading</Text>
          <Text size="body" tone="secondary">
            Soft text under it.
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
        <Callout tone="warning">
          <Text size="body">A warning on dark.</Text>
        </Callout>
      </Stack>
    </Mode>
  );
}
