"use client";
import { CodeBlock, Method, Row, Stack, Table, Tabs, Text } from "interspan/react";
import { useBeatValue, type PieceProps } from "./beat";

const REQUEST = `{
  "stream": "str_8f2a",
  "question": "Gate open?"
}`;
const RESPONSE = `{
  "answer": "Yes, since 14:02:11.",
  "confidence": 0.97
}`;

/** One call, its request, response and headers, the open tab moving on by itself. */
export default function RequestTabs({ beat }: PieceProps) {
  const [tab, setTab] = useBeatValue(beat, ["Request", "Response", "Headers"]);
  return (
    <Stack gap={24}>
      <Row gap={8} align="baseline">
        <Method method="POST" />
        <Text as="span" size="body">
          /v1/streams/{"{id}"}/ask
        </Text>
      </Row>
      <Tabs
        label="Call"
        variant="line"
        value={tab}
        onValueChange={setTab}
        tabs={[
          { name: "Request", content: <CodeBlock code={REQUEST} /> },
          { name: "Response", content: <CodeBlock code={RESPONSE} /> },
          {
            name: "Headers",
            content: (
              <Table
                header={false}
                label="Headers"
                columns={[{ name: "Name" }, { name: "Value", tone: "secondary" }]}
                rows={[
                  ["Authorization", "Bearer rsp_…4f2a"],
                  ["Content-Type", "application/json"],
                  ["Respan-Region", "us-east"],
                ]}
              />
            ),
          },
        ]}
      />
    </Stack>
  );
}
