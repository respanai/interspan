import { Table } from "interspan/pages";
import { Share } from "interspan/charts";

export default function MeterGoal() {
  return (
    <Table
      label="This week"
      columns={[{ name: "Measure" }, { name: "Of the goal", wide: true }, { name: "Goal", align: "end", narrow: true }]}
      rows={[
        ["Interviews", <Share key="share" value={7} of={6} goal />, "6"],
        ["Calls", <Share key="share" value={21} of={40} goal />, "40"],
      ]}
    />
  );
}
