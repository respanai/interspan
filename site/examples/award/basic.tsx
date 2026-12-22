import { Award, Cell, Grid } from "interspan/pages";

const First = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M5.75 5.25 8.5 3.25v9.5M5.5 12.75h6" /></svg>
);
const Flag = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 14V2.75h8.5L10.25 6l2.25 3.25H4" /></svg>
);
const Bolt = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M9 2 3.75 9H8l-1 5 5.25-7H8z" /></svg>
);

export default function AwardBasic() {
  return (
    <Grid columns={3}>
      <Cell span={1}>
        <Award icon={<First />} name="First place" count={5} size="large" showName description="Best week on the team" />
      </Cell>
      <Cell span={1}>
        <Award icon={<Flag />} name="Goal met" count={12} size="large" showName description="A week at 100% or more" />
      </Cell>
      <Cell span={1}>
        <Award icon={<Bolt />} name="Biggest day" count={0} size="large" showName description="Most shipped in one day" />
      </Cell>
    </Grid>
  );
}
