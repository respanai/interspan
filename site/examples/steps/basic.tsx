import { CodeBlock, Steps, Text } from "interspan/pages";

export default function StepsBasic() {
  return (
    <Steps
      items={[
        {
          title: "Install the package",
          content: <CodeBlock code="npm install package-name" />,
        },
        {
          title: "Load the styles",
          content: (
            <>
              <Text size="body">Once, in the root layout.</Text>
              <CodeBlock title="app/layout.tsx" code={'import "package-name/styles.css";'} />
            </>
          ),
        },
        {
          title: "Use a component",
          content: <Text size="body">Import it where it is needed.</Text>,
        },
      ]}
    />
  );
}
