import { Heading, Stack } from "interspan/react";
import { Progress } from "interspan/react/charts";
import type { PieceProps } from "./beat";

/** An eval run in progress: cases pass and fail beat by beat until the run ends, then the next run starts. */
export default function Evals({ beat }: PieceProps) {
  const step = (beat + 3) % 7;
  const done = step === 6;
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Eval run" description="span-02 against 500 labeled clips." />
      <Progress
        label="Cases"
        total={500}
        parts={[
          { name: "Passed", value: done ? 471 : step * 78 },
          { name: "Failed", value: done ? 29 : step * 5 },
        ]}
        rest="Running"
        note={done ? "Done" : `About ${(6 - step) * 20} s left`}
      />
    </Stack>
  );
}
