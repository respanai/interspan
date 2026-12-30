import { Stack, Text } from "interspan/pages";

export default function TextSizes() {
  return (
    <Stack gap={24}>
      <Text as="h2" size="title">
        Release notes
      </Text>
      <Text size="lead" tone="secondary">
        What changed in December, and what to do about it.
      </Text>
      <Text>Exports now keep the order of the table they came from.</Text>
      <Text size="label" tone="tertiary">
        Dec 22, 2026
      </Text>
    </Stack>
  );
}
