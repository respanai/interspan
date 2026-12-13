import { Cell, Grid, LinkCard } from "interspan/pages";

export default function LinkCardNames() {
  return (
    <Grid columns={4}>
      <Cell span={1}>
        <LinkCard href="/docs/quickstart/" name="Quickstart" />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/api/" name="API reference" />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/changelog/" name="Changelog" />
      </Cell>
      <Cell span={1}>
        <LinkCard href="https://status.respan.ai" name="Status" />
      </Cell>
    </Grid>
  );
}
