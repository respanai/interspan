import { CodeGroup, Heading, Stack } from "interspan/react";

export default function InstallTabs() {
  return (
    <Stack gap={24}>
      <Heading size="heading" title="Add a component" description="Copy it into your project. The code is yours." />
      <CodeGroup
        label="Package manager"
        items={[
          { name: "npm", code: "npx interspan add stat" },
          { name: "pnpm", code: "pnpm dlx interspan add stat" },
          { name: "bun", code: "bunx interspan add stat" },
        ]}
      />
    </Stack>
  );
}
