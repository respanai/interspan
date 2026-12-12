import { Link, Stack, Text } from "interspan/pages";

export default function LinkVariants() {
  return (
    <Stack gap={24}>
      <Text size="body">
        A sentence with an{" "}
        <Link href="#" variant="inline">
          inline link
        </Link>{" "}
        in it.
      </Text>
      <Link href="#" variant="standalone">
        Standalone
      </Link>
      <Link href="#" variant="subtle">
        Subtle
      </Link>
      <Link href="https://example.com" variant="standalone">
        Leaves the site
      </Link>
    </Stack>
  );
}
