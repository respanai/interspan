import { Grid, Cell } from "interspan/react";
import { Stat } from "interspan/react/charts";

export default function StatRow() {
  return (
    <Grid>
      <Cell span={1}>
        <Stat label="Requests" value={48213} previous={41020} trend={[31, 34, 32, 37, 41, 28, 26, 39, 42, 45, 43, 48]} />
      </Cell>
      <Cell span={1}>
        <Stat label="Cost" value={4218.5} previous={3760} format="money" goodWhen="down" />
      </Cell>
      <Cell span={1}>
        <Stat label="Error rate" value={0.0124} previous={0.0201} format="percent" goodWhen="down" />
      </Cell>
      <Cell span={1}>
        <Stat label="Latency, p90" value={1260} previous={1250} format="duration" goodWhen="down" />
      </Cell>
    </Grid>
  );
}
