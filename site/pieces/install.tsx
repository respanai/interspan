import { CodeBlock, Steps, Text } from "interspan/pages";

export default function Install() {
  return (
    <Steps
      items={[
        { title: "Install", content: <CodeBlock code="npm i interspan" /> },
        { title: "Load the styles", content: <CodeBlock title="app/layout.tsx" code={'import "interspan/pages/style.css";'} /> },
        { title: "Build", content: <Text size="body">Every part is ready to use.</Text> },
      ]}
    />
  );
}
