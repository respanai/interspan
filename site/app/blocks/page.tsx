import { Stack, Text } from "interspan/pages";
import { Site } from "@/components/doc";
import { BlockList } from "@/components/blocks";
import { pageMetadata } from "@/components/meta";

export const metadata = pageMetadata({
  title: "Blocks · Interspan",
  description: "Whole screens made only of Interspan components, with no CSS of their own. Copy one into your app and make it yours.",
  path: "/blocks/",
});

export default function BlocksPage() {
  return (
    <Site path="/blocks/" nav={false}>
      <Stack gap={104}>
        <Stack gap={24} as="header">
          <Text as="h1" size="display">
            Blocks
          </Text>
          <Text size="lead" tone="soft">
            Whole screens made only of components, with no CSS of their own. Copy one in and it is yours.
          </Text>
        </Stack>
        <BlockList />
      </Stack>
    </Site>
  );
}
