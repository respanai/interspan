import { Table } from "interspan/pages";

export default function TableGroups() {
  return (
    <Table
      label="Statement"
      columns={[{ name: "Item" }, { name: "November", align: "end" }, { name: "December", align: "end" }]}
      rows={[
        { heading: "Revenue" },
        ["Usage", "$18,204", "$21,390"],
        ["Seats", "$4,100", "$4,300"],
        { heading: "Costs" },
        ["Providers", "$9,870", "$11,020"],
        ["Hosting", "$1,240", "$1,310"],
      ]}
      footer={["Left", "$11,194", "$13,360"]}
    />
  );
}
