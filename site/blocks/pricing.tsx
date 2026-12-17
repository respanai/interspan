import { Accordion, Button, Cell, Grid, List, Page, Row, Section, Stack, Text } from "interspan/pages";

const PLANS = [
  { name: "Starter", price: "$0", note: "a month", items: ["3 streams", "1 seat", "Community help"], action: "Start free", isMain: false },
  { name: "Team", price: "$240", note: "a month", items: ["Unlimited streams", "10 seats", "Email help"], action: "Start a trial", isMain: true },
  { name: "Company", price: "$960", note: "a month", items: ["Single sign-on", "Audit log", "A named contact"], action: "Talk to us", isMain: false },
];

export default function Pricing() {
  return (
    <Page
      brand={{ logo: <Text as="span" size="heading">Tidewater</Text>, href: "#home", label: "Tidewater" }}
      home="#home"
      links={[
        { name: "Research", href: "#research" },
        { name: "Pricing", href: "#pricing", current: true },
        { name: "Docs", href: "#docs" },
      ]}
      footer={{ position: "end", note: "Tidewater Lab" }}
    >
      <Stack gap={64}>
        <Stack gap={24}>
          <Text as="h1" size="display">
            Pay for what you watch
          </Text>
          <Text size="lead" tone="secondary">
            Every plan answers every question. You pay for streams and seats.
          </Text>
        </Stack>
        <Grid columns={3}>
          {PLANS.map((plan) => (
            <Cell key={plan.name} span={1}>
              <Stack gap={24}>
                <Stack gap={16}>
                  <Text size="heading">{plan.name}</Text>
                  <Row gap={8} align="baseline">
                    <Text size="title">{plan.price}</Text>
                    <Text size="label" tone="secondary">
                      {plan.note}
                    </Text>
                  </Row>
                </Stack>
                <List variant="bullet" items={plan.items} />
                <Button size="large" variant={plan.isMain ? "primary" : "secondary"} fullWidth>
                  {plan.action}
                </Button>
              </Stack>
            </Cell>
          ))}
        </Grid>
        {/* The questions are a part of their own: a named section, not more of the plans. */}
        <Section name="Questions">
          <Accordion
            items={[
              { name: "Can I change plans?", content: "Any day. The difference is worked out to the day." },
              { name: "What counts as a stream?", content: "One camera or feed, however long it runs." },
              { name: "Do you offer discounts?", content: "Half price for schools and nonprofits." },
            ]}
          />
        </Section>
      </Stack>
    </Page>
  );
}
