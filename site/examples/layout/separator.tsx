import { Separator, Stack, Text } from "interspan/react";

export default function LayoutSeparator() {
  return (
    <Stack gap={24}>
      <Text size="body">Above</Text>
      <Separator />
      <Text size="body">Below</Text>
    </Stack>
  );
}
