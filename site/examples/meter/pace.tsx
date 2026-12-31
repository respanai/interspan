import { Stack } from "interspan/pages";
import { Meter } from "interspan/charts";

export default function MeterPace() {
  return (
    <Stack>
      <Meter label="5-hour" value={0.42} max={1} format="percent" note="Resets in 2h" pace={{ at: 0.6, says: "18% under pace" }} />
      <Meter label="Weekly" value={0.71} max={1} format="percent" note="Resets Sun 10:50 PM" pace={{ at: 0.43, says: "Runs out in 1d 5h", isOver: true }} />
      <Meter label="Monthly" value={1} max={1} format="percent" note="Resets Jan 1" />
    </Stack>
  );
}
