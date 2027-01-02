import { Callout, Stack, Text } from "interspan/pages";

export default function CalloutTones() {
  return (
    <Stack gap={24}>
      <Callout tone="note">
        <Text size="body">Something worth knowing.</Text>
      </Callout>
      <Callout tone="tip">
        <Text size="body">A quicker way to do it.</Text>
      </Callout>
      <Callout tone="attention">
        <Text size="body">Something that waits for your answer.</Text>
      </Callout>
      <Callout tone="warning">
        <Text size="body">Something that may go wrong.</Text>
      </Callout>
      <Callout tone="error">
        <Text size="body">Something that went wrong.</Text>
      </Callout>
      <Callout tone="success">
        <Text size="body">Something that went right.</Text>
      </Callout>
    </Stack>
  );
}
