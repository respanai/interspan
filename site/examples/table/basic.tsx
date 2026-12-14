import { Table } from "interspan/react";

export default function TableBasic() {
  return (
    <Table
      columns={[{ name: "Name" }, { name: "Status", tone: "secondary" }, { name: "Count", align: "end" }]}
      rows={[
        ["Alpha", "Active", "1,204"],
        ["Beta", "Paused", "86"],
        ["Gamma", "Active", "12"],
      ]}
    />
  );
}
