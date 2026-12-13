import { Callout, Cell, CodeBlock, Contents, Grid, List, Page, Prose, Quote, Sidenote, Stack, Table, Text } from "interspan/pages";

const SECTIONS = [
  { name: "Watching costs too much", id: "cost" },
  { name: "Memory that carries forward", id: "memory" },
  { name: "What it does today", id: "today" },
  { name: "How we measured it", id: "measure" },
  { name: "Where it falls short", id: "limits" },
  { name: "Using it", id: "use" },
];

function Heading(props: { at: number }) {
  const section = SECTIONS[props.at];
  return (
    <Text as="h2" size="heading" id={section?.id}>
      {section?.name}
    </Text>
  );
}

export default function Article() {
  return (
    <Page
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#home", label: "Tidewater" }}
      home="#home"
      links={[
        { name: "Research", href: "#research", current: true },
        { name: "Pricing", href: "#pricing" },
        { name: "Docs", href: "#docs" },
      ]}
      footer={{ position: "end", note: "Tidewater Lab" }}
    >
      <Grid>
        <Cell span={1}>
          <Contents rail items={SECTIONS.map((s) => ({ name: s.name, href: `#${s.id}` }))} />
        </Cell>
        <Cell span={2}>
          <Stack gap={40}>
            <Stack gap={24}>
              <Text size="label" tone="secondary">
                Research · March 3
              </Text>
              <Text as="h1" size="display">
                Introducing Tide-2
              </Text>
              <Text size="lead" tone="secondary">
                A model that watches a stream, keeps what it has seen and answers questions while it watches.
              </Text>
            </Stack>
            <Stack gap={24}>
              <Heading at={0} />
              <Sidenote note="All figures on this page are made up for this example.">
                <Prose>
                  <p>
                    A model without memory reads the whole history again for every new frame. The longer a stream runs, the more
                    each answer costs, until it cannot keep up with the camera at all.
                  </p>
                </Prose>
              </Sidenote>
            </Stack>
            <Stack gap={24}>
              <Heading at={1} />
              <Prose>
                <p>
                  Tide-2 keeps what it has seen in a state that carries from frame to frame. A new frame updates the state. Nothing
                  is read twice, so the hundredth hour costs what the first did.
                </p>
              </Prose>
              <Quote by="Tidewater Lab">Every frame costs the same, however long the model has been watching.</Quote>
            </Stack>
            <Stack gap={24}>
              <Heading at={2} />
              <List
                variant="bullet"
                items={["Counts people and things as they come and go", "Answers when something happened, not only whether", "Keeps watching while it answers"]}
              />
            </Stack>
            <Stack gap={24}>
              <Heading at={3} />
              <Table
                caption="One hour of video at five frames a second, one question a minute."
                columns={[{ name: "Model" }, { name: "Cost per hour", align: "end" }, { name: "Answer time", align: "end" }]}
                rows={[
                  ["Tide-2", "$0.20", "90 ms"],
                  ["Reads the history each time", "$41.00", "2.4 s"],
                ]}
              />
            </Stack>
            <Stack gap={24}>
              <Heading at={4} />
              <Callout tone="warning">
                <Text size="body">It forgets what it has not seen for a day. Long gaps need a fresh start.</Text>
              </Callout>
            </Stack>
            <Stack gap={24}>
              <Heading at={5} />
              <CodeBlock title="watch.ts" code={`const stream = await tide.watch(cameraUrl);\nconst answer = await stream.ask("How many people came in?");`} />
            </Stack>
          </Stack>
        </Cell>
      </Grid>
    </Page>
  );
}
