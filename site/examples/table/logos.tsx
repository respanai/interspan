"use client";
import { Menu, ProviderLogo, Row, Table, Text, type ProviderName } from "interspan/pages";

const more = (
  <svg viewBox="0 0 16 16" fill="currentColor">
    <path d="M4 7h2v2H4zM7 7h2v2H7zM10 7h2v2h-2z" />
  </svg>
);

const model = (logo: ProviderName, name: string, routes: string) => (
  <Row key="model" gap={8} align="baseline">
    <ProviderLogo name={logo} decorative size="icon" />
    <span>
      {name}
      <br />
      <Text as="span" size="label" tone="secondary">
        {routes}
      </Text>
    </span>
  </Row>
);

const menu = (name: string) => <Menu key="menu" label={`Actions for ${name}`} icon={more} items={[{ name: "Copy ID", onSelect: () => console.info(name) }]} />;

export default function TableLogos() {
  return (
    <Table
      columns={[{ name: "Model" }, { name: "Requests", align: "end" }, { name: "Cost", align: "end" }, { name: "", narrow: true, align: "end" }]}
      rows={[
        [model("anthropic", "Claude Sonnet 4.6", "3 routes"), "48,210", "$312.40", menu("Claude Sonnet 4.6")],
        [model("openai", "GPT-5.5", "2 routes"), "31,877", "$268.15", menu("GPT-5.5")],
        [model("mistral", "Mistral Large", "1 route"), "9,044", "$18.07", menu("Mistral Large")],
      ]}
    />
  );
}
