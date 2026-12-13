import { Badge, Heading, Stack, Table } from "interspan/pages";

export default function Logs() {
  return (
    <Stack gap={16}>
      <Heading size="heading" title="Recent requests" />
      <Table
        columns={[{ name: "Model", nowrap: true }, { name: "Status" }, { name: "Latency", align: "end" }]}
        rows={[
          ["span-02", <Badge key="a" tone="success" mono>200</Badge>, "212ms"],
          ["claude-opus-5-5", <Badge key="b" tone="success" mono>200</Badge>, "1.8s"],
          ["gpt-5.2", <Badge key="c" tone="warning" mono>429</Badge>, "84ms"],
          ["gemini-3-pro", <Badge key="d" tone="error" mono>500</Badge>, "30s"],
        ]}
      />
    </Stack>
  );
}
