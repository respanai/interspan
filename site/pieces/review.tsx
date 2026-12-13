import { Heading, Kbd, Stack, Table } from "interspan/pages";
import { Progress } from "interspan/charts";

export default function Review() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Review queue" />
      <Progress
        label="Clips"
        total={1240}
        parts={[
          { name: "Reviewed", value: 612 },
          { name: "Labeled", value: 318 },
          { name: "Skipped", value: 46 },
        ]}
        rest="New"
        note="About 12 min left"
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
