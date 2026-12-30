import { Cell, Grid, ProviderLogo } from "interspan/pages";
import { Stat } from "interspan/charts";

export default function StatWords() {
  return (
    <Grid>
      <Cell span={1}>
        <Stat label="Billing" value="Async" note="Every 5 minutes" href="/pages/table/" />
      </Cell>
      <Cell span={1}>
        <Stat label="Top provider" value="Anthropic" mark={<ProviderLogo name="anthropic" colored decorative />} note="$12.8K this month" href="/pages/table/" />
      </Cell>
      <Cell span={1}>
        <Stat label="Tokens" value={2_749_000_000} previous={2_610_000_000} goodWhen="neither" note="2.5B in" />
      </Cell>
      <Cell span={1}>
        <Stat label="Active projects" value={undefined} previous={null} />
      </Cell>
    </Grid>
  );
}
