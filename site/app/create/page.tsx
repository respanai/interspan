import { Stack, Text } from "interspan/pages";
import { Site } from "@/components/doc";
import { pageMetadata } from "@/components/meta";
import { Create } from "@/components/create";
import { readCreateTokens } from "@/components/create-tokens";

export const metadata = pageMetadata({
  title: "Create · Interspan",
  description: "Pick a brand color, the tone of the grays, a scale and a mode. Every part follows at once. Copy the theme or share the link.",
  path: "/create/",
});

export default function CreatePage() {
  return (
    <Site path="/create/" nav={false}>
      <Stack gap={64}>
        <Stack gap={24} as="header">
          <Text as="h1" size="display">
            Create
          </Text>
          <Text size="lead" tone="secondary">
            Four choices, and every part follows. The rest is already decided.
          </Text>
        </Stack>
        <Create tokens={readCreateTokens()} />
      </Stack>
    </Site>
  );
}
