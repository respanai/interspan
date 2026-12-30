import { Row, Stack, Text, WorkStatus } from "interspan/pages";

const statuses = [
  { label: "Triage", state: "triage", color: "#e5753b" },
  { label: "Backlog", state: "backlog" },
  { label: "Todo", state: "unstarted" },
  { label: "In progress", state: "started", progress: 0.5, color: "#da962c" },
  { label: "In review", state: "started", progress: 0.75, color: "#26895d" },
  { label: "Done", state: "completed", color: "#6580e6" },
  { label: "Canceled", state: "canceled" },
];

export default function WorkStatusBasic() {
  return <Stack gap={8}>
    {statuses.map(({ label, ...status }) => <Row key={label} gap={8}><WorkStatus {...status} /><Text>{label}</Text></Row>)}
  </Stack>;
}
