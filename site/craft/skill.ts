import { site } from "interspan/pages/registry";
import { parts } from "@/craft/rules";
import { leadOf } from "@/components/leads";
import { CHART_ITEMS, COMPONENT_GROUPS, hrefOf } from "@/components/nav";
import { PACKAGES } from "@/components/packages";

const count = parts.reduce((n, p) => n + p.rules.length, 0);
const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** The Craft rules as an agent skill: one SKILL.md, the same words as the site, generated at build time. */
export const skill = [
  "---",
  "name: interspan",
  "description: Rules for type, color, motion, states, side panels and how parts stand together on pages, docs and apps. Use when building, styling or reviewing any page or component, or when Interspan components are in the project.",
  "---",
  "",
  "# Interspan",
  "",
  `${count} rules in ${words[parts.length] ?? parts.length} parts. Each names where Interspan keeps it: a token, a component or a check. When the project uses Interspan, use the token or component named instead of writing a value.`,
  "",
  "## How to use it",
  "",
  "The request after /interspan says what to do:",
  "",
  "- Build: make the page or component, then check it against every rule below.",
  "- Review: list each rule a file breaks, with the line. Change nothing.",
  "- Fix: change the file until it breaks no rule, and say what changed.",
  "- Explain: answer with the rule and where the system keeps it.",
  "",
  "## Set up",
  "",
  "React 19:",
  "",
  "```tsx",
  `// ${PACKAGES.react.install}`,
  `import "${PACKAGES.react.style}"; // once, in the root layout`,
  `import { Button, Page, Stack, Text } from "${PACKAGES.react.entry}";`,
  `import { LineChart } from "${PACKAGES.react.charts}";`,
  "```",
  "",
  "SolidJS 1.9 has the same components and props:",
  "",
  "```tsx",
  `// ${PACKAGES.solid.install}`,
  `import "${PACKAGES.solid.style}";`,
  `import { Button, Page, Stack, Text } from "${PACKAGES.solid.entry}";`,
  "```",
  "",
  "Components take no className and no style. Wrap the app in Page, or give an element around them the class interspan.",
  "",
  "## Components",
  "",
  `Read a component's page before using it, for its props and examples: ${site}/pages/button.md. All pages: ${site}/llms.txt.`,
  "",
  ...[...COMPONENT_GROUPS, { name: "Charts", items: CHART_ITEMS }].flatMap((group) => [
    `### ${group.name}`,
    "",
    ...group.items.map((item) => `- [${item.name}](${site}${hrefOf(item.name).replace(/\/$/, ".md")}): ${leadOf(item.name)}`),
    "",
  ]),
  ...parts.flatMap((part) => [
    `## ${part.name}`,
    "",
    part.lead,
    "",
    ...part.rules.map((r) => r.kept?.length ? `- ${r.rule} Kept in: ${r.kept.map((k) => `\`${k}\``).join(", ")}.` : `- ${r.rule}`),
    "",
  ]),
].join("\n");
