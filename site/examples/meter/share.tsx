import { Table } from "interspan/pages";
import { Share } from "interspan/charts";

const KEYS = [
  { name: "Production", spend: 567 },
  { name: "Staging", spend: 121 },
  { name: "Legacy", spend: 3 },
];

export default function MeterShare() {
  const total = KEYS.reduce((sum, key) => sum + key.spend, 0);
  return (
    <Table
      label="Spend by key"
      columns={[{ name: "Key" }, { name: "Share" }, { name: "Spend", align: "end", nowrap: true }]}
      rows={KEYS.map((key) => [key.name, <Share key="share" value={key.spend} of={total} />, `$${key.spend}`])}
    />
  );
}
