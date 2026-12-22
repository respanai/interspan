import { Award, Cell, Grid } from "interspan/pages";

export default function AwardBasic() {
  return (
    <Grid>
      <Cell span={1}>
        <Award art="crown" name="First place" count={2} size="large" showName description="Best week on the team" progress />
      </Cell>
      <Cell span={1}>
        <Award art="flag" name="Goal met" count={12} size="large" showName description="A week at 100% or more" progress />
      </Cell>
      <Cell span={1}>
        <Award art="flame" name="Every day" count={18} size="large" showName description="Shipped all seven days" progress />
      </Cell>
      <Cell span={1}>
        <Award art="broom" name="Cleanup" count={0} size="large" showName description="Deleted more than added" progress />
      </Cell>
    </Grid>
  );
}
