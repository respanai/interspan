import { Code, Tabs, Text } from "interspan/pages";

export default function TabsSwitch() {
  return (
    <Tabs
      label="View"
      variant="switch"
      tabs={[
        { name: "Preview", content: <Text size="body">What it looks like.</Text> },
        { name: "Code", content: <Code>{"<Thing />"}</Code> },
      ]}
    />
  );
}
