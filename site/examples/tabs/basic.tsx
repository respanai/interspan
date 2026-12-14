import { Tabs, Text } from "interspan/react";

export default function TabsBasic() {
  return (
    <Tabs
      label="Example"
      variant="line"
      tabs={[
        { name: "First", content: <Text size="body">The first view.</Text> },
        { name: "Second", content: <Text size="body">The second view.</Text> },
        { name: "Third", content: <Text size="body">The third view.</Text> },
      ]}
    />
  );
}
