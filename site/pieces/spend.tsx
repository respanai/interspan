import { Heading, Stack } from "interspan/pages";
import { BarChart } from "interspan/charts";

const DAYS = [
  { day: "2026-12-06", spend: 412 },
  { day: "2026-12-07", spend: 368 },
  { day: "2026-12-08", spend: 604 },
  { day: "2026-12-09", spend: 655 },
  { day: "2026-12-10", spend: 702 },
  { day: "2026-12-11", spend: 671 },
  { day: "2026-12-12", spend: 748 },
];

/** The same chart is on the wall twice, once in each mode, and the wall turns between them. */
export default function Spend() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Spend per day" />
      <BarChart label="Spend per day" data={DAYS} x="day" y="spend" format="money" />
    </Stack>
  );
}
