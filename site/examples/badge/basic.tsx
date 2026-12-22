import { Badge, Method, Row, Stack, Table } from "interspan/pages";

const METHODS = ["GET", "POST", "PATCH", "DELETE"] as const;

export default function BadgeBasic() {
  return (
    <Stack gap={40}>
      <Row gap={8}>
        <Badge tone="neutral">Beta</Badge>
        <Badge tone="success">Live</Badge>
        <Badge tone="warning">Deprecated</Badge>
        <Badge tone="error">Removed</Badge>
        <Badge tone="unread">Unread</Badge>
      </Row>
      <Table
        label="Endpoints"
        header={false}
        columns={[{ name: "Method", narrow: true }, { name: "Path" }]}
        rows={METHODS.map((m) => [<Method key={m} method={m} />, "/v1/keys"])}
      />
    </Stack>
  );
}
