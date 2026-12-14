import { Accordion, Button, Cell, Grid, List, Page, Stack, Text } from "interspan/react";

const PLANS = [
  { name: "Starter", price: "$0", note: "Free", items: ["3 streams", "1 seat", "Community help"], action: "Start free", isMain: false },
  { name: "Team", price: "$240", note: "Per month", items: ["Unlimited streams", "10 seats", "Email help"], action: "Start a trial", isMain: true },
  { name: "Company", price: "$960", note: "Per month", items: ["Single sign-on", "Audit log", "A named contact"], action: "Talk to us", isMain: false },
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
                  <Stack gap={16}>
                    <Text size="title">{plan.price}</Text>
                    <Text size="label" tone="secondary">
                      {plan.note}
                    </Text>
                  </Stack>
                </Stack>
                <List variant="bullet" items={plan.items} />
                <Button size="large" variant={plan.isMain ? "primary" : "secondary"} fullWidth>
                  {plan.action}
                </Button>
              </Stack>
            </Cell>
          ))}
          <Cell span={3}>
            <Accordion
              items={[
                { name: "Can I change plans?", content: "Any day. The difference is worked out to the day." },
                { name: "What counts as a stream?", content: "One camera or feed, however long it runs." },
                { name: "Do you offer discounts?", content: "Half price for schools and nonprofits." },
              ]}
            />
          </Cell>
        </Grid>
      </Stack>
    </Page>
  );
}
