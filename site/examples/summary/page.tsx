import { Summary } from "interspan/charts";
import { Cell, Grid, ProviderLogo } from "interspan/pages";

const parts = { figures: [{ label: "Requests", format: "count" }, { label: "Cost", format: "money" }, { label: "Failed", format: "percent" }], links: [{ label: "Models", href: "#models" }, { label: "Usage", href: "#usage" }] } as const;

export default function SummaryPage() {
  const values = [1_284_000, 18_430, 0.0042];
  return (
    <Grid>
      <Cell span={2}>
        <Summary
          name="Anthropic"
          href="#anthropic"
          mark={<ProviderLogo name="anthropic" colored decorative />}
          line="12 models"
          {...parts}
          figures={parts.figures.map((figure, i) => ({ ...figure, value: values[i] }))}
          trend={{ label: "Requests, 7 days", values: [120, 164, 151, 190, 210, 204, 245] }}
        />
      </Cell>
      <Cell span={2}>
        <Summary name="Mistral" href="#mistral" mark={<ProviderLogo name="mistral" colored decorative />} {...parts} trend={{ label: "Requests, 7 days" }} loading />
      </Cell>
      <Cell span={2}>
        <Summary name="Meta" href="#meta" mark={<ProviderLogo name="meta" colored decorative />} {...parts} error="Couldn’t read usage: the provider timed out." />
      </Cell>
    </Grid>
  );
}
