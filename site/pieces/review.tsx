import { Heading, Kbd, Stack, Table } from "interspan/react";
import { Progress } from "interspan/react/charts";
import type { PieceProps } from "./beat";

/** A queue being worked through: the bar fills a little on every beat, then a new batch starts. */
export default function Review({ beat }: PieceProps) {
  const step = beat % 8;
  const reviewed = 612 + step * 58;
  const labeled = 318 + step * 21;
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Review queue" />
      <Progress
        label="Clips"
        total={1240}
        parts={[
          { name: "Reviewed", value: reviewed },
          { name: "Labeled", value: labeled },
          { name: "Skipped", value: 46 + step * 3 },
        ]}
        rest="New"
        note={`About ${12 - step} min left`}
      />
      <Table
        header={false}
        label="Keys"
        columns={[{ name: "Key" }, { name: "Does", tone: "secondary" }]}
        rows={[
          [<Kbd key="a">A</Kbd>, "Accept"],
          [<Kbd key="r">R</Kbd>, "Reject"],
          [<Kbd key="s">Space</Kbd>, "Play or pause"],
        ]}
      />
    </Stack>
  );
}
