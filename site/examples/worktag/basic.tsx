import { Row, WorkTag } from "interspan/pages";

export default function WorkTagBasic() {
  return (
    <Row gap={8}>
      <WorkTag label="Bug" tone="red" />
      <WorkTag label="Feature" tone="blue" />
      <WorkTag label="Research" tone="purple" />
      <WorkTag label="Docs" />
      <WorkTag label="Codex" brand="codex" />
    </Row>
  );
}
