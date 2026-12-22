import { Callout, Cell, Grid, Page, Rows, Stack, Text } from "interspan/pages";

export default function Changelog() {
  return (
    <Page
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#home", label: "Tidewater" }}
      home="#home"
      links={[
        { name: "Research", href: "#research" },
        { name: "Changelog", href: "#changelog", current: true },
        { name: "Docs", href: "#docs" },
      ]}
      footer={{ position: "fixed", note: "Tidewater Lab" }}
    >
      <Grid>
        <Cell span={1}>
          <Stack gap={24}>
            <Text as="h1" size="title">
              Changelog
            </Text>
            <Text size="body" tone="secondary">
              A release every week.
            </Text>
          </Stack>
        </Cell>
        <Cell span={3}>
          <Stack gap={24}>
            <Callout tone="warning">Version 3 drops the old stream names. Rename them before you update.</Callout>
            <Rows
              items={[
                { href: "#v3-2", lead: "Mar 14", title: "Ask about any stream from one place", trail: "3.2" },
                { href: "#v3-1", lead: "Mar 7", title: "Answers cite the frame they came from", trail: "3.1" },
                { href: "#v3-0", lead: "Feb 28", title: "Streams keep a week of memory", trail: "3.0" },
                { href: "#v2-9", lead: "Feb 21", title: "Pause a stream without losing its memory", trail: "2.9" },
                { href: "#v2-8", lead: "Feb 14", title: "First answer in under a second", trail: "2.8" },
                { href: "#v2-7", lead: "Feb 7", title: "Keys scoped to one stream", trail: "2.7" },
                { href: "#v2-6", lead: "Jan 31", title: "Usage by stream on the bill", trail: "2.6" },
              ]}
            />
          </Stack>
        </Cell>
      </Grid>
    </Page>
  );
}
