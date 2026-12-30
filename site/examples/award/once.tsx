import { Award, Cell, Grid } from "interspan/pages";

export default function AwardOnce() {
  return (
    <Grid>
      <Cell span={2}>
        <Award art="honorTen" tier="honor" name="10x engineer" count={2} size="large" description="Ten times a typical month" progress />
      </Cell>
      <Cell span={1}>
        <Award art="crown" tier="legendary" name="First place" count={1} size="large" showName description="Best quarter on the team" progress />
      </Cell>
      <Cell span={1}>
        <Award art="flame" tier="epic" name="Every day" count={6} size="large" showName description="Shipped all seven days" progress />
      </Cell>
      <Cell span={1}>
        <Award art="flag" tier="rare" name="Goal met" count={15} size="large" showName description="A week at 100% or more" progress />
      </Cell>
      <Cell span={1}>
        <Award art="mug" tier="common" name="Early start" count={0} size="large" showName description="Shipped before nine" progress />
      </Cell>
    </Grid>
  );
}
