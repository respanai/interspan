import { Heading, Method, Row, Stack, Text } from "interspan/pages";

const ENDPOINTS = [
  { method: "POST", path: "/v1/streams" },
  { method: "GET", path: "/v1/streams/{id}" },
  { method: "PATCH", path: "/v1/keys/{id}" },
  { method: "DELETE", path: "/v1/streams/{id}" },
] as const;

export default function Endpoints() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Streams" description="Open a stream, ask it questions, close it." />
      <Stack gap={12}>
        {ENDPOINTS.map((e) => (
          <Row key={e.method + e.path} gap={8} align="baseline">
            <Method method={e.method} />
            <Text as="span" size="body">
              {e.path}
            </Text>
          </Row>
        ))}
      </Stack>
    </Stack>
  );
}
