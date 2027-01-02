import { Badge, Row } from "interspan/pages";

export default function BadgeMark() {
  return (
    <Row gap={8}>
      <Badge tone="neutral" mark="idle">Idle</Badge>
      <Badge tone="neutral" mark="working">Working</Badge>
      <Badge tone="attention" mark="waiting">Waiting on you</Badge>
      <Badge tone="success" mark="review">Ready for review</Badge>
      <Badge tone="neutral" mark="done">Done</Badge>
      <Badge tone="error" mark="failed">Failed</Badge>
      <Badge tone="warning" mark="off">Offline</Badge>
    </Row>
  );
}
