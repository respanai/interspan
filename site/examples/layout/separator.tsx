import { Separator, Stack, Text } from "interspan/pages";

export default function LayoutSeparator() {
  return (
    <Stack gap={24}>
      <Text size="body">Above</Text>
      <Separator />
      <Text size="body">Below</Text>
    </Stack>
  );
}
