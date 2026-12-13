import { Cell, Grid, LinkCard } from "interspan/pages";

const Mark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <rect x="4" y="4" width="16" height="16" />
  </svg>
);

export default function LinkCardBasic() {
  return (
    <Grid columns={3}>
      <Cell span={1}>
        <LinkCard href="/docs/" logo={<Mark />} name="Quickstart" description="Open a stream and ask your first question." />
      </Cell>
      <Cell span={1}>
        <LinkCard href="https://example.com" logo={<Mark />} name="Pricing" description="By the hour of video watched." />
      </Cell>
      <Cell span={1}>
        <LinkCard href="/docs/errors/" name="Errors" />
      </Cell>
    </Grid>
  );
}
