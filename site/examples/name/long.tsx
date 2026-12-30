import { Name, ProviderLogo, Stack, Text } from "interspan/pages";

const LONG = "Customer support assistant for the European region, second trial";

export default function NameLong() {
  return (
    <div style={{ maxInlineSize: 240 }}>
      <Stack gap={16}>
        <Text size="body">
          <Name name={LONG} mark={<ProviderLogo name="openai" decorative />} href="#support" />
        </Text>
        <Text size="body">
          <Name name={LONG} mark={<ProviderLogo name="openai" decorative />} href="#support" wrap />
        </Text>
      </Stack>
    </div>
  );
}
