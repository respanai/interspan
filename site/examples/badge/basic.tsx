import { Badge, Method, Row, Stack, Text } from "interspan/pages";

export default function BadgeBasic() {
  return (
    <Stack gap={24}>
      <Row gap={8}>
        <Badge tone="neutral">Beta</Badge>
        <Badge tone="success">Live</Badge>
        <Badge tone="warning">Deprecated</Badge>
        <Badge tone="error">Removed</Badge>
        <Badge tone="unread">Unread</Badge>
      </Row>
      <Stack gap={12}>
        {(["GET", "POST", "PATCH", "DELETE"] as const).map((m) => (
          <Row key={m} gap={8} align="baseline">
            <Method method={m} />
            <Text as="span" size="body">
              /v1/keys
            </Text>
          </Row>
        ))}
      </Stack>
    </Stack>
  );
}
