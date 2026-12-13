import { Heading, Row, Stack } from "interspan/pages";
import { Stat } from "interspan/charts";

export default function Usage() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="This week" />
      <Row gap={40} align="start">
        <Stat label="Requests" value={48213} previous={41020} trend={[31, 34, 32, 37, 41, 28, 26, 39, 42, 45, 43, 48]} />
        <Stat label="Cost" value={4218.5} previous={3760} format="money" goodWhen="down" />
      </Row>
    </Stack>
  );
}
