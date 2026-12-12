import { CodeGroup } from "interspan/pages";

export default function CodeGroupBasic() {
  return (
    <CodeGroup
      label="Package manager"
      syncKey="package-manager"
      items={[
        { name: "npm", code: "npm install package-name" },
        { name: "pnpm", code: "pnpm add package-name" },
        { name: "bun", code: "bun add package-name" },
      ]}
    />
  );
}
