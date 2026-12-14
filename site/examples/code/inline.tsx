import { Code, Text } from "interspan/react";

export default function CodeInline() {
  return (
    <Text size="body">
      Set <Code>size</Code> to <Code copy>small</Code>. The second one copies on a click.
    </Text>
  );
}
