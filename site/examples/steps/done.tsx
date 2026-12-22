import { CodeBlock, Steps, Text } from "interspan/pages";

export default function StepsDone() {
  return (
    <Steps
      items={[
        {
          title: "Create an API key",
          done: true,
          content: <Text size="body">Your app sends it with every request.</Text>,
        },
        {
          title: "Install the package",
          content: <CodeBlock code="npm install package-name" />,
        },
      ]}
    />
  );
}
