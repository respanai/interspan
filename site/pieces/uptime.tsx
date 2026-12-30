import { Figures, Heading, Stack } from "interspan/pages";

export default function Uptime() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Last 30 days" />
      <Figures
        items={[
          { value: "99.98%", name: "Uptime" },
          { value: "388 ms", name: "Median latency" },
          { value: "1.4M", name: "Requests" },
          { value: "0.02%", name: "Errors" },
        ]}
      />
    </Stack>
  );
}
