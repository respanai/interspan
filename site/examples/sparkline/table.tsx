import { Table } from "interspan/react";
import { Sparkline } from "interspan/react/charts";

const DAYS = Array.from({ length: 12 }, (_, i) => `Dec ${i + 2}`);

export default function SparklineTable() {
  return (
    <Table
      columns={[{ name: "Model" }, { name: "Requests", align: "end" }, { name: "Last 12 days" }]}
      rows={[
        ["claude-opus-5-5", "48,213", <Sparkline key="a" values={[3104, 3420, 3215, 3702, 4108, 2810, 2655, 3940, 4215, 4502, 4330, 4821]} points={DAYS} />],
        ["gpt-5.2", "31,904", <Sparkline key="b" values={[4010, 3822, 3640, 3518, 3302, 3015, 3120, 2944, 3012, 3208, 3105, 3190]} points={DAYS} />],
        ["gemini-3-pro", "12,460", <Sparkline key="c" values={[802, 915, 930, 1004, 948, 1102, 1210, 1144, 1206, 1318, 1240, 1246]} points={DAYS} />],
      ]}
    />
  );
}
