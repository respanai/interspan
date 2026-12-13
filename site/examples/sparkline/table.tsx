import { Table } from "interspan/pages";
import { Sparkline } from "interspan/charts";

export default function SparklineTable() {
  return (
    <Table
      columns={[{ name: "Model" }, { name: "Requests", align: "end" }, { name: "Last 12 days" }]}
      rows={[
        ["claude-opus-5-5", "48,213", <Sparkline key="a" values={[31, 34, 32, 37, 41, 28, 26, 39, 42, 45, 43, 48]} />],
        ["gpt-5.2", "31,904", <Sparkline key="b" values={[40, 38, 36, 35, 33, 30, 31, 29, 30, 32, 31, 32]} />],
        ["gemini-3-pro", "12,460", <Sparkline key="c" values={[8, 9, 9, 10, 9, 11, 12, 11, 12, 13, 12, 12]} />],
      ]}
    />
  );
}
