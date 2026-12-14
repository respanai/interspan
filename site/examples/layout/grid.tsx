import { Cell, Grid, Text } from "interspan/react";

export default function LayoutGrid() {
  return (
    <Grid>
      <Cell span={1}>
        <Text size="label" tone="secondary">
          Column 1
        </Text>
      </Cell>
      <Cell span={2}>
        <Text size="label" tone="secondary">
          Columns 2 to 3
        </Text>
      </Cell>
      <Cell span={1}>
        <Text size="label" tone="secondary">
          Column 4
        </Text>
      </Cell>
    </Grid>
  );
}
