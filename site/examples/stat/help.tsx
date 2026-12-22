import { Stat } from "interspan/charts";
import { Cell, Grid, Link } from "interspan/pages";

export default function StatHelp() {
  return (
    <Grid>
      <Cell span={1}>
        <Stat label="Annualized" help="The last complete month, times twelve." value={1284000} format="money" previous={1190000} note="Nov 2026" />
      </Cell>
      <Cell span={1}>
        <Stat
          label="Balance"
          value={18240}
          format={{ money: "EUR" }}
          note={
            <>
              <Link href="#statement" variant="inline">
                Statement
              </Link>
              , <time dateTime="2026-12-22T14:00:00Z">2h ago</time>
            </>
          }
        />
      </Cell>
      <Cell span={1}>
        <Stat label="Renewals" help="Contracts that end in the next 30 days." value="None" muted note="Next in March" />
      </Cell>
    </Grid>
  );
}
