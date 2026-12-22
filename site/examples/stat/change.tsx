import { Table } from "interspan/pages";
import { Change } from "interspan/charts";

export default function StatChange() {
  return (
    <Table
      columns={[{ name: "Project" }, { name: "Requests", align: "end" }, { name: "Week", align: "end" }]}
      rows={[
        ["Acme", "48.2K", <Change key="a" value={0.175} />],
        ["Globex", "31.7K", <Change key="b" value={-0.042} />],
        ["Initech", "9.4K", <Change key="c" value={27.4} />],
      ]}
    />
  );
}
