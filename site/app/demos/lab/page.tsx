import { Button, Cell, Figure, Figures, Footer, Grid, Page, Row, Rows, Section, Stack, Text } from "interspan/pages";

export const metadata = { title: "Tidewater Lab" };

const BRAND = {
  logo: (
    <Text as="span" size="heading">
      Tidewater Lab
    </Text>
  ),
  href: "/demos/lab/",
  label: "Tidewater Lab",
};

const RESEARCH = [
  { href: "#state-tracking", lead: "Nov 28", title: "Keeping track without looking back", trail: "Paper" },
  { href: "#occlusion-set", lead: "Nov 12", title: "Occlusion Set: 1,400 hours of objects that leave and return", trail: "Dataset" },
  { href: "#frame-budget", lead: "Oct 30", title: "A frame budget for live video models", trail: "Note" },
  { href: "#memory-decay", lead: "Oct 9", title: "How fast should a model forget?", trail: "Paper" },
  { href: "#tide-runtime", lead: "Sep 22", title: "Tide, a runtime for models that keep state", trail: "Code" },
];

const PEOPLE = [
  { name: "Mara Ellison", role: "Director" },
  { name: "Tomas Okafor", role: "Memory and state" },
  { name: "Ines Varga", role: "Datasets" },
  { name: "Ravi Lindqvist", role: "Runtime" },
  { name: "Yuki Brandt", role: "Evaluation" },
  { name: "Noor Castell", role: "Visiting researcher" },
];

function Heading(props: { children: string; id?: string }) {
  return (
    <Text as="h2" size="heading" id={props.id}>
      {props.children}
    </Text>
  );
}

export default function Lab() {
  return (
    <Page
      fluid
      brand={BRAND}
      home="/demos/lab/"
      links={[
        { name: "Research", href: "#research", current: true },
        { name: "People", href: "#people" },
        { name: "Join", href: "#join" },
      ]}
      actions={
        <>
          <Button variant="plain" href="#people">
            Contact
          </Button>
          <Button href="#join">Join the list</Button>
          <Button variant="primary" href="#tide-runtime">
            Get the code
          </Button>
        </>
      }
      footer={
        <Footer
          logo={BRAND.logo}
          note="Lisbon. Papers under CC BY 4.0."
          groups={[
            { name: "Research", items: [{ name: "Papers", href: "#research" }, { name: "Code", href: "#tide-runtime" }] },
            { name: "Lab", items: [{ name: "People", href: "#people" }, { name: "Join", href: "#join" }] },
          ]}
          legal="© 2026"
          social={[{ name: "GitHub", href: "#tide-runtime" }]}
        />
      }
    >
      <Section>
        <Grid>
          <Cell span={3}>
            <Stack gap={24} as="header">
              <Text as="h1" size="display">
                We study how machines remember what they see.
              </Text>
              <Text size="lead" tone="soft">
                Six people working on perception that runs for hours and keeps its place.
              </Text>
            </Stack>
          </Cell>
        </Grid>
      </Section>
      <Section id="research">
        <Grid>
          <Cell span={1}>
            <Heading>Recent research</Heading>
          </Cell>
          <Cell span={3}>
            <Rows items={RESEARCH} />
          </Cell>
        </Grid>
      </Section>
      <Section id="state-tracking">
        <Grid>
          <Cell span={1}>
            <Heading>Featured paper</Heading>
          </Cell>
          <Cell span={3}>
            <Stack gap={40}>
              <Stack gap={24}>
                <Stack gap={16}>
                  <Text size="label" tone="soft">
                    Okafor, Varga, Ellison · November 28, 2026
                  </Text>
                  <Text as="h3" size="title">
                    Keeping track without looking back
                  </Text>
                </Stack>
                <Text size="body">
                Video models read their past again for every new frame, so the cost of an answer grows with the length
                of the stream. We train a tracker that carries a fixed-size state instead. Each frame updates the state
                once and is never read again. On six-hour streams it holds 92.4% of objects through occlusion at a flat
                8 ms a frame.
                </Text>
              </Stack>
              <Figures
                items={[
                  { value: "92.4%", name: "Held through occlusion" },
                  { value: "8 ms", name: "Per frame" },
                  { value: "6 h", name: "Longest stream tested" },
                  { value: "41M", name: "Parameters" },
                ]}
              />
              <Figure
                src="/sample.jpg"
                alt="A street corner seen from a fixed camera. A white box marks a pickup truck crossing."
                ratio="16:9"
                caption="Figure 1. The tracker keeps the truck from its first frame to its last."
              />
              <Row gap={8} align="center">
                <Button size="small" variant="primary" href="#state-tracking">
                  Read the paper
                </Button>
                <Button size="small" variant="secondary" href="#tide-runtime">
                  Get the code
                </Button>
              </Row>
            </Stack>
          </Cell>
        </Grid>
      </Section>
      <Section id="people">
        <Grid>
          <Cell span={1}>
            <Heading>People</Heading>
          </Cell>
          {PEOPLE.map((person, i) => (
            <Cell key={person.name} span={1} start={i % 3 === 0 ? 2 : undefined}>
              <Stack gap={12}>
                <Text size="body">{person.name}</Text>
                <Text size="label" tone="soft">
                  {person.role}
                </Text>
              </Stack>
            </Cell>
          ))}
        </Grid>
      </Section>
      <Section id="join">
        <Grid>
          <Cell span={1}>
            <Heading>Join</Heading>
          </Cell>
          <Cell span={3}>
            <Stack gap={24}>
              <Text size="body">
                We take two doctoral students and one engineer a year. Applications for 2027 close on February 1.
              </Text>
              <Row gap={8} align="center">
                <Button size="small" variant="secondary" href="#join">
                  Apply
                </Button>
              </Row>
            </Stack>
          </Cell>
        </Grid>
      </Section>
    </Page>
  );
}
