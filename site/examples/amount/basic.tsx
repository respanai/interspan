import { Amount, Table } from "interspan/pages";

export default function AmountBasic() {
  return (
    <Table
      label="Usage by project"
      columns={[{ name: "Project" }, { name: "Requests", align: "end" }, { name: "Spend", align: "end" }, { name: "Error rate", align: "end" }, { name: "Median time", align: "end" }]}
      rows={[
        ["Atlas", <Amount key="r" value={48_213} unit="requests" />, <Amount key="s" value={4204.5} format="money" />, <Amount key="e" value={0.0184} format="percent" />, <Amount key="t" value={1840} format="duration" />],
        ["Harbor", <Amount key="r" value={2_914_022_118} unit="requests" />, <Amount key="s" value={182.4} format="money" />, <Amount key="e" value={0.00042} format="percent" />, <Amount key="t" value={640} format="duration" />],
        ["Orbit", <Amount key="r" value={840} unit="requests" />, <Amount key="s" value={0.0031} format="money" />, <Amount key="e" value={null} format="percent" />, <Amount key="t" value={null} format="duration" />],
      ]}
    />
  );
}
