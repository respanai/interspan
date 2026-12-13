import { Heading, Stack, Table } from "interspan/pages";
import { Sparkline } from "interspan/charts";

export default function Models() {
  return (
    <Stack gap={16}>
      <Heading size="heading" title="Models" />
      <Table
        columns={[{ name: "Model", nowrap: true }, { name: "Requests", align: "end" }, { name: "12 days" }]}
        rows={[
          ["span-02", "48,213", <Sparkline key="a" values={[31, 34, 32, 37, 41, 28, 26, 39, 42, 45, 43, 48]} />],
          ["claude-opus-5-5", "31,904", <Sparkline key="b" values={[40, 38, 36, 35, 33, 30, 31, 29, 30, 32, 31, 32]} />],
          ["gemini-3-pro", "12,460", <Sparkline key="c" values={[8, 9, 9, 10, 9, 11, 12, 11, 12, 13, 12, 12]} />],
        ]}
      />
    </Stack>
  );
}
