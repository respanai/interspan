import { Table } from "interspan/pages";

const CALLS = [
  ["Dec 15, 12:04", "Loading dock", "sk-…4f2a", "Span-03", "142 s", "$0.08"],
  ["Dec 15, 11:52", "Lobby", "sk-…9c10", "Span-03", "36 s", "$0.02"],
  ["Dec 15, 11:40", "Parking lot", "sk-…4f2a", "Span-03", "218 s", "$0.12"],
  ["Dec 15, 11:31", "Back gate", "sk-…77b3", "Span-03", "64 s", "$0.04"],
];

export default function TableFold() {
  return (
    <Table
      label="Calls"
      columns={[
        { name: "When", nowrap: true },
        { name: "Stream", nowrap: true },
        { name: "Key", nowrap: true, fold: true },
        { name: "Model", nowrap: true, fold: true },
        { name: "Length", align: "end" },
        { name: "Cost", align: "end" },
      ]}
      rows={CALLS}
    />
  );
}
