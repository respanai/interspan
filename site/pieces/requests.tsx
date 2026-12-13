import { Heading, Stack } from "interspan/pages";
import { LineChart } from "interspan/charts";

const days = [
  { day: "2026-12-01", requests: 31200 },
  { day: "2026-12-02", requests: 33900 },
  { day: "2026-12-03", requests: 32400 },
  { day: "2026-12-04", requests: 36800 },
  { day: "2026-12-05", requests: 41200 },
  { day: "2026-12-06", requests: 28400 },
  { day: "2026-12-07", requests: 26100 },
  { day: "2026-12-08", requests: 38900 },
  { day: "2026-12-09", requests: 42300 },
  { day: "2026-12-10", requests: 44800 },
  { day: "2026-12-11", requests: 43100 },
  { day: "2026-12-12", requests: 48200 },
];

export default function Requests() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Requests per day" />
      <LineChart label="Requests per day" data={days} x="day" y="requests" />
    </Stack>
  );
}
