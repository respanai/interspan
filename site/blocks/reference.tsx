import { Callout, Code, CodeBlock, Method, Page, Row, Stack, Table, Text, type NavGroup } from "interspan/pages";

const NAV: NavGroup[] = [
  { name: "Start", items: [{ name: "Introduction", href: "#intro" }, { name: "Keys", href: "#keys" }] },
  {
    name: "Reference",
    items: [
      {
        name: "Streams",
        items: [
          { name: "Open a stream", href: "#streams-open", method: "POST" },
          { name: "Get a stream", href: "#streams-get", method: "GET" },
          { name: "Close a stream", href: "#streams-close", method: "DELETE" },
        ],
      },
      {
        name: "Questions",
        items: [
          { name: "Ask", href: "#questions-ask", method: "POST" },
          { name: "List answers", href: "#questions-list", method: "GET" },
        ],
      },
      { name: "Errors", href: "#errors" },
    ],
  },
];

const REQUEST = `curl https://api.tidewater.dev/v1/streams \\
  -H "Authorization: Bearer $TIDEWATER_KEY" \\
  -d source=rtsp://dock-4.local/live \\
  -d memory=8h`;

const RESPONSE = `{
  "id": "str_9c2f41",
  "source": "rtsp://dock-4.local/live",
  "memory": "8h",
  "status": "opening",
  "opened_at": "2026-12-13T05:40:12Z"
}`;

const FIELDS = [{ name: "Field", nowrap: true }, { name: "What it is" }, { name: "Required", hideName: true, tone: "secondary" as const, narrow: true }];

export default function Reference() {
  return (
    <Page
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#intro", label: "Tidewater" }}
      home="#intro"
      nav={{ groups: NAV, current: "#streams-open" }}
      rail={{
        width: "wide",
        content: (
          <Stack gap={24}>
            <CodeBlock title="Request" code={REQUEST} />
            <CodeBlock title="Response" code={RESPONSE} />
          </Stack>
        ),
      }}
      footer={{ position: "fixed", note: "Tidewater API v1" }}
    >
      <Stack gap={40}>
        <Stack gap={16}>
          <Text as="h1" size="title">
            Open a stream
          </Text>
          <Row gap={8}>
            <Method method="POST" />
            <Code>/v1/streams</Code>
          </Row>
          <Text size="body" tone="secondary">
            Starts watching a video source. The stream keeps its memory until you close it or the memory runs out.
          </Text>
        </Stack>
        <Stack gap={16}>
          <Text as="h2" size="heading">
            Body
          </Text>
          <Table
            columns={FIELDS}
            rows={[
              [<Code key="source">source</Code>, "An RTSP, HLS or file address.", "Required"],
              [<Code key="memory">memory</Code>, "How far back answers may look, from 10m to 24h.", "1h"],
              [<Code key="label">label</Code>, "Your own name for the stream, shown in the console.", "None"],
            ]}
          />
        </Stack>
        <Stack gap={16}>
          <Text as="h2" size="heading">
            Returns
          </Text>
          <Text size="body" tone="secondary">
            The stream, with status opening. It turns live once the first frame arrives, usually within two seconds.
          </Text>
          <Callout tone="note">A stream that sees no frame for a minute closes itself and keeps its answers.</Callout>
        </Stack>
      </Stack>
    </Page>
  );
}
