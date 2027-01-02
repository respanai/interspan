import { Badge, Row } from "interspan/pages";

export default function BadgeMark() {
  return (
    <Row gap={8}>
      <Badge tone="neutral" mark="circle-dotted">Idle</Badge>
      <Badge tone="neutral" mark="circle-loading">Working</Badge>
      <Badge tone="attention" mark="circle-half">Waiting on you</Badge>
      <Badge tone="success" mark="circle-three-quarters">Ready for review</Badge>
      <Badge tone="neutral" mark="circle-check">Done</Badge>
      <Badge tone="error" mark="circle-alert">Failed</Badge>
      <Badge tone="warning" mark="circle-slash">Offline</Badge>
    </Row>
  );
}
