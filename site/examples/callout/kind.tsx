import { Button, Callout, Stack, Text } from "interspan/pages";

export default function CalloutKind() {
  return (
    <Stack gap={40}>
      <Callout
        tone="error"
        kind="Out of credits"
        action={
          <Button size="small" variant="secondary">
            Add credits
          </Button>
        }
      >
        <Text size="body">Add credits to keep using Span-03.</Text>
      </Callout>
      <Callout tone="success" kind={false}>
        <Text size="body">Payment received.</Text>
      </Callout>
    </Stack>
  );
}
