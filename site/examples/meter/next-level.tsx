import { Stack } from "interspan/pages";
import { NextLevel } from "interspan/charts";

export default function MeterNextLevel() {
  return (
    <Stack gap={40}>
      <NextLevel label="Speed" value={46} next={50} how="Answer in 1.8s, now 2.1s" />
      <NextLevel label="Accuracy" value={82} next={90} how="Get 95% right, now 91%" />
    </Stack>
  );
}
