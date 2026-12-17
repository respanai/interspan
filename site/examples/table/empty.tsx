import { Table } from "interspan/pages";

export default function TableEmpty() {
  return (
    <Table
      label="Models"
      columns={[{ name: "Model", wide: true }, { name: "Context", align: "end" }, { name: "Input", align: "end" }]}
      rows={[]}
      state={{ kind: "empty", message: "No models match" }}
    />
  );
}
