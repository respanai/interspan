import { Code, Text } from "interspan/pages";

export default function CodeInline() {
  return (
    <Text size="body">
      Set <Code>size</Code> to <Code copy>small</Code>. The second one copies on a click.
    </Text>
  );
}
