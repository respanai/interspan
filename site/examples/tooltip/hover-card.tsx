import { HoverCard, Link, Stack, Text } from "interspan/pages";

export default function TooltipHoverCard() {
  return (
    <Text size="body">
      Read the{" "}
      <HoverCard
        content={
          <Stack gap={8}>
            <Text size="label">Guide</Text>
            <Text size="body" tone="soft">
              How to set up a project, in five steps.
            </Text>
          </Stack>
        }
      >
        <Link href="/docs/guide/" variant="inline">
          guide
        </Link>
      </HoverCard>{" "}
      first.
    </Text>
  );
}
