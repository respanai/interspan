import { Badge, Heading, Stack, Table } from "interspan/pages";
import { ModelName } from "./model-name";

export default function Logs() {
  return (
    <Stack gap={16}>
      <Heading size="heading" title="Recent requests" />
      <Table
        columns={[{ name: "Model", nowrap: true }, { name: "Status" }, { name: "Latency", align: "end" }]}
        rows={[
          [<ModelName key="a" logo="anthropic" name="claude-opus-5-5" />, <Badge key="a" tone="success" mono>200</Badge>, "1.8 s"],
          [<ModelName key="b" logo="openai" name="gpt-5.2" />, <Badge key="b" tone="warning" mono>429</Badge>, "84 ms"],
          [<ModelName key="c" logo="google" name="gemini-3-pro" />, <Badge key="c" tone="error" mono>500</Badge>, "30 s"],
          [<ModelName key="d" logo="deepseek" name="deepseek-v4" />, <Badge key="d" tone="success" mono>200</Badge>, "642 ms"],
          [<ModelName key="e" logo="mistral" name="mistral-large-3" />, <Badge key="e" tone="success" mono>200</Badge>, "512 ms"],
        ]}
      />
    </Stack>
  );
}
