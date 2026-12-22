import { Status, Table } from "interspan/pages";

export default function BadgeStatus() {
  return (
    <Table
      label="Payments"
      columns={[{ name: "Customer" }, { name: "Status" }, { name: "Amount", align: "end" }]}
      rows={[
        ["Acme", <Status key="1" tone="error">Failed</Status>, "$412.40"],
        ["Globex", <Status key="2" tone="warning">Past due</Status>, "$96.00"],
        ["Initech", <Status key="3" tone="success">Recovered</Status>, "$1,280.00"],
        ["Umbrella", <Status key="4" tone="neutral">Paid</Status>, "$24.00"],
      ]}
    />
  );
}
