import { HoverCard, Link, Text } from "interspan/pages";

export default function TooltipHoverCard() {
  return (
    <Text size="body">
      Read the{" "}
      <HoverCard title="Guide" description="How to set up a project, in five steps.">
        <Link href="/docs/guide/" variant="inline">
          guide
        </Link>
      </HoverCard>{" "}
      first.
    </Text>
  );
}
