import { IssueKey, Stack, Text } from "interspan/pages";

const issues = [
  { key: "ENG-7", priority: 1, title: "Fix the failing build" },
  { key: "ENG-12", priority: 2, title: "Retry a dropped connection" },
  { key: "ENG-31", priority: 4, title: "Name the export after its project" },
  { key: "ENG-48", priority: 0, title: "Group logs by session" },
];

export default function IssueKeyBasic() {
  return <Stack gap={8}>
    {issues.map(({ key, priority, title }) => <Text key={key}><IssueKey issueKey={key} priority={priority} /> {title}</Text>)}
  </Stack>;
}
