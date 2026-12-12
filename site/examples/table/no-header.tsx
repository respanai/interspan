import { Table } from "interspan/pages";

export default function TableNoHeader() {
  return (
    <Table
      header={false}
      label="Scores on the long-horizon benchmark"
      columns={[{ name: "Model" }, { name: "Score", align: "end" }]}
      rows={[
        ["Span-03", "71.4"],
        ["Span-02", "64.9"],
        ["Span-01", "52.0"],
      ]}
    />
  );
}
