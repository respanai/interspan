import { Stack } from "interspan/react";
import { Meter } from "interspan/react/charts";

export default function MeterBasic() {
  return (
    <Stack>
      <Meter label="Monthly budget" value={620} max={1000} format="money" />
      <Meter label="Requests on plan" value={86400} max={100000} />
      <Meter label="Storage" value={10.6e9} max={10e9} />
    </Stack>
  );
}
