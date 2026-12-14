import { Heading, Stack } from "interspan/react";
import { Meter } from "interspan/react/charts";
import type { PieceProps } from "./beat";

/** Limits filling as the month goes on. */
export default function Budget({ beat }: PieceProps) {
  const step = beat % 6;
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Limits" />
      <Meter label="Monthly budget" value={620 + step * 48} max={1000} format="money" />
      <Meter label="Requests on plan" value={86400 + step * 2100} max={100000} />
    </Stack>
  );
}
