import { Heading, Stack } from "interspan/pages";

export default function HeadingSection() {
  return (
    <Stack gap={40}>
      <Heading
        size="title"
        title="Add someone or change a role"
        description="Someone new can sign in right away. The owner is always an admin."
      />
      <Heading size="heading" title="Recent activity" description="The last 300 actions, newest first." />
    </Stack>
  );
}
