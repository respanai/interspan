import { Stack, Text } from "interspan/pages";

export default function TextTones() {
  return (
    <Stack gap={12}>
      <Text>Primary, for what is read first</Text>
      <Text tone="secondary">Secondary, for descriptions and labels</Text>
      <Text tone="tertiary">Tertiary, for times and counts</Text>
      <Text tone="error">3 requests failed</Text>
      <Text tone="warning">Budget at 90%</Text>
      <Text tone="success">All checks passed</Text>
    </Stack>
  );
}
