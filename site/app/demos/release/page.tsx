import { Button, Callout, Cell, Field, Figures, Grid, List, Page, Row, Section, Stack, Text } from "interspan/react";

export const metadata = { title: "Plume 4.0" };

const BRAND = {
  logo: (
    <Text as="span" size="heading">
      Plume
    </Text>
  ),
  href: "/demos/release/",
  label: "Plume",
};

const PLANS = [
  {
    name: "Personal",
    price: "$0",
    note: "Free, for one person",
    items: ["Unlimited notes", "Two devices", "Offline on every device"],
    action: "Start free",
  },
  {
    name: "Team",
    price: "$8",
    note: "Per person, per month",
    items: ["Shared notebooks", "Unlimited devices", "Version history for a year"],
    action: "Start a trial",
  },
];

const CHANGELOG = [
  {
    version: "4.0",
    date: "December 9, 2026",
    notes: ["Sync rebuilt on a local log", "Search finds words inside images", "Notebooks open in their own window"],
  },
  { version: "3.6", date: "October 21, 2026", notes: ["Tables paste from spreadsheets", "Dark mode follows the system clock"] },
  { version: "3.5", date: "September 2, 2026", notes: ["Links between notes show a preview", "Exports keep folder structure"] },
  { version: "3.4", date: "July 15, 2026", notes: ["Faster start on large libraries", "Shared notebooks show who edited last"] },
  { version: "3.3", date: "May 27, 2026", notes: ["Checklists move with the keyboard", "Fixed lost cursor after undo on iPad"] },
];

function Heading(props: { children: string }) {
  return (
    <Text as="h2" size="heading">
      {props.children}
    </Text>
  );
}

export default function Release() {
  return (
    <Page
      brand={BRAND}
      home="/demos/release/"
      links={[
        { name: "What’s new", href: "#new", current: true },
        { name: "Pricing", href: "#pricing" },
        { name: "Changelog", href: "#changelog" },
      ]}
      footer={{
        position: "end",
        note: "Plume 4.0. Notes that stay on your device first.",
        links: [
          { name: "Privacy", href: "#privacy" },
          { name: "Status", href: "#status" },
        ],
      }}
    >
      <Section>
        <Grid>
          <Cell span={3}>
            <Stack gap={40} as="header">
              <Stack gap={24}>
                <Text size="overline" tone="secondary">
                  Version 4.0
                </Text>
                <Text as="h1" size="display">
                  Notes that sync before you look up.
                </Text>
                <Text size="lead" tone="secondary">
                  Plume 4.0 writes every change on your device first, then syncs it in under half a second.
                </Text>
              </Stack>
              <Row gap={8} align="center">
                <Button size="large" variant="primary" href="#sign-up">
                  Get Plume 4.0
                </Button>
                <Button size="large" variant="secondary" href="#changelog">
                  Read the changelog
                </Button>
              </Row>
            </Stack>
          </Cell>
        </Grid>
      </Section>
      <Section id="new">
        <Grid>
          <Cell span={1}>
            <Heading>What’s new</Heading>
          </Cell>
          <Cell span={3}>
            <Stack gap={40}>
              <Figures
                items={[
                  { value: "0.4 s", name: "Sync, any device" },
                  { value: "3×", name: "Faster search" },
                  { value: "120 ms", name: "Cold start" },
                  { value: "0", name: "Notes lost offline" },
                ]}
              />
              <List
                variant="bullet"
                items={[
                  "Every change lands on your device first, so nothing waits on the network.",
                  "Search reads the words inside photos and scans.",
                  "A notebook can open in a window of its own.",
                ]}
              />
            </Stack>
          </Cell>
        </Grid>
      </Section>
      <Section id="pricing">
        <Grid>
          <Cell span={1}>
            <Heading>Pricing</Heading>
          </Cell>
          {PLANS.map((plan) => (
            <Cell key={plan.name} span={1}>
              <Stack gap={24}>
                <Stack gap={16}>
                  <Text size="heading">{plan.name}</Text>
                  <Stack gap={8}>
                    <Text size="title">{plan.price}</Text>
                    <Text size="label" tone="secondary">
                      {plan.note}
                    </Text>
                  </Stack>
                </Stack>
                <List variant="bullet" items={plan.items} />
                <Button size="large" variant="secondary" href="#sign-up" fullWidth>
                  {plan.action}
                </Button>
              </Stack>
            </Cell>
          ))}
        </Grid>
      </Section>
      <Section id="sign-up">
        <Grid>
          <Cell span={1}>
            <Heading>Sign up</Heading>
          </Cell>
          <Cell span={2}>
            <form action="#sign-up">
              <Stack gap={24}>
                <Text size="body" tone="secondary">
                  Free for one person. No card needed.
                </Text>
                <Field size="large" label="Name" name="name" autoComplete="name" />
                <Field size="large" label="Email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
                <Button size="large" variant="primary" type="submit" fullWidth>
                  Create account
                </Button>
              </Stack>
            </form>
          </Cell>
        </Grid>
      </Section>
      <Section id="changelog">
        <Grid>
          <Cell span={1}>
            <Heading>Changelog</Heading>
          </Cell>
          <Cell span={3}>
            <Stack gap={40}>
              <Callout tone="warning">
                <Text size="body">4.0 changes the sync format. Update every device before you edit shared notebooks.</Text>
              </Callout>
              {CHANGELOG.map((release) => (
                <Stack key={release.version} gap={16}>
                  <Row gap={16} align="baseline">
                    <Text as="h3" size="heading">
                      {release.version}
                    </Text>
                    <Text size="label" tone="secondary">
                      {release.date}
                    </Text>
                  </Row>
                  <List variant="bullet" items={release.notes} />
                </Stack>
              ))}
            </Stack>
          </Cell>
        </Grid>
      </Section>
    </Page>
  );
}
