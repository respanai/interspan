import { Heading, Stack } from "interspan/pages";
import { Meter } from "interspan/charts";

export default function Budget() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Limits" />
      <Meter label="Monthly budget" value={620} max={1000} format="money" />
      <Meter label="Requests on plan" value={86400} max={100000} />
    </Stack>
  );
}
