import { Heading, Row, Stack } from "interspan/react";
import { Stat } from "interspan/react/charts";
import type { PieceProps } from "./beat";

/** The week so far, counting up as requests come in. */
export default function Usage({ beat }: PieceProps) {
  const requests = 48213 + beat * 173;
  return (
    <Stack gap={24}>
      <Heading size="heading" title="This week" />
      <Row gap={40} align="start">
        <Stat label="Requests" value={requests} previous={41020} trend={[31, 34, 32, 37, 41, 28, 26, 39, 42, 45, 43, requests / 1000]} />
        <Stat label="Cost" value={4218.5 + beat * 14.2} previous={3760} format="money" goodWhen="down" />
      </Row>
    </Stack>
  );
}
