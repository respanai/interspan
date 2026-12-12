import { CodeGroup } from "interspan/pages";

export default function CodeGroupSynced() {
  return (
    <CodeGroup
      label="Package manager"
      syncKey="package-manager"
      items={[
        { name: "npm", code: "npm run dev" },
        { name: "pnpm", code: "pnpm dev" },
        { name: "bun", code: "bun dev" },
      ]}
    />
  );
}
