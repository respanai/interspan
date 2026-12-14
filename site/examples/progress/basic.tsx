import { Stack } from "interspan/react";
import { Progress } from "interspan/react/charts";

export default function ProgressBasic() {
  return (
    <Stack>
      <Progress
        label="Clips labeled"
        total={1240}
        parts={[
          { name: "Reviewed", value: 612 },
          { name: "Labeled", value: 318 },
          { name: "Skipped", value: 46 },
        ]}
        rest="New"
        note="About 12 min left"
      />
      <Progress label="Eval run" total={500} parts={[{ name: "Passed", value: 412 }, { name: "Failed", value: 88 }]} />
    </Stack>
  );
}
