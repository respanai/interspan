import { CodeBlock, Steps, Text } from "interspan/react";

export default function Install() {
  return (
    <Steps
      items={[
        { title: "Install", content: <CodeBlock code="npm i interspan" /> },
        { title: "Load the styles", content: <CodeBlock title="app/layout.tsx" code={'import "interspan/style.css";'} /> },
        { title: "Build", content: <Text size="body">Every part is ready to use.</Text> },
      ]}
    />
  );
}
