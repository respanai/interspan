import { Cell, Grid } from "interspan/pages";
import { Stat } from "interspan/charts";

export default function StatWords() {
  return (
    <Grid>
      <Cell span={1}>
        <Stat label="Billing" value="Async" note="Every 5 minutes" href="/pages/table/" />
      </Cell>
      <Cell span={1}>
        <Stat label="Unpaid" value={12840} format="money" note="15 customers" href="/pages/table/" />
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
