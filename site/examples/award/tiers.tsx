import { Award, Cell, Grid } from "interspan/pages";

export default function AwardTiers() {
  return (
    <Grid>
      <Cell span={1}>
        <Award art="mug" tier="common" name="Early start" count={12} size="large" showName description="Shipped before nine" />
      </Cell>
      <Cell span={1}>
        <Award art="flag" tier="rare" name="Goal met" count={4} size="large" showName description="A week at 100% or more" />
      </Cell>
      <Cell span={1}>
        <Award art="flame" tier="epic" name="Every day" count={2} size="large" showName description="Shipped all seven days" />
      </Cell>
      <Cell span={1}>
        <Award art="crown" tier="legendary" name="First place" count={1} size="large" showName description="Best quarter on the team" />
      </Cell>
    </Grid>
  );
}
