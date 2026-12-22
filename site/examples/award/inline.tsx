import { Award, Row, Text } from "interspan/pages";

const First = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M5.75 5.25 8.5 3.25v9.5M5.5 12.75h6" /></svg>
);

export default function AwardInline() {
  return (
    <Row>
      <Text as="span">Maya Patel</Text>
      <Award icon={<First />} name="First place" />
    </Row>
  );
}
