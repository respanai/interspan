import { Award, Row, Text } from "interspan/pages";

export default function AwardInline() {
  return (
    <Row>
      <Text as="span">Maya Patel</Text>
      <Award art="crown" name="First place" count={5} />
    </Row>
  );
}
