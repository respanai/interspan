// Writes the table of parts in each README from the docs' own list, so a new component never goes missing from npm or GitHub.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CHARTS, COMPONENT_GROUPS } from "../site/components/nav.ts";

const root = join(import.meta.dirname, "..");
const READMES = [
  { file: "README.md", from: "interspan" },
  { file: "packages/pages/README.md", from: "interspan" },
  { file: "packages/react/README.md", from: "@interspan/react" },
  { file: "packages/solid/README.md", from: "@interspan/solid" },
];

for (const { file, from } of READMES) {
  const rows = [
    ...COMPONENT_GROUPS.map((group) => [group.name, group.items.map((item) => item.name).join(", ")]),
    ["Charts", `${CHARTS.join(", ")}, from \`${from}/charts\``],
    ["Code colors", `\`highlight\` from \`${from}/highlight\`, with \`shiki\``],
    ["Diagrams", `\`drawDiagram\` from \`${from}/diagram\`, with \`mermaid\``],
  ];
  const table = ["| Group | Parts |", "| --- | --- |", ...rows.map(([group, parts]) => `| ${group} | ${parts} |`)].join("\n");
  const path = join(root, file);
  const text = readFileSync(path, "utf8");
  if (!/\| Group \| Parts \|/.test(text)) throw new Error(`${file} has no table of parts`);
  writeFileSync(path, text.replace(/\| Group \| Parts \|\n(\|.*\n?)+/, () => `${table}\n`));
}
console.log(`build-readmes: ${READMES.length} tables of parts`);
