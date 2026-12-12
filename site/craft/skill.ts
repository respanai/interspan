import { parts } from "@/craft/rules";

const count = parts.reduce((n, p) => n + p.rules.length, 0);

/** The Craft rules as an agent skill: one SKILL.md, the same words as the site, generated at build time. */
export const skill = [
  "---",
  "name: interspan",
  "description: Rules for type, color, motion, states and browser defaults on pages, docs and sites. Use when building, styling or reviewing any page or component, or when Interspan components are in the project.",
  "---",
  "",
  "# Interspan",
  "",
  `${count} rules in five parts. Each names where Interspan keeps it: a token, a component or a check. When the project uses Interspan, use the token or component named instead of writing a value.`,
  "",
  ...parts.flatMap((part) => [
    `## ${part.name}`,
    "",
    part.lead,
    "",
    ...part.rules.map((r) => r.kept?.length ? `- ${r.rule} Kept in: ${r.kept.map((k) => `\`${k}\``).join(", ")}.` : `- ${r.rule}`),
    "",
  ]),
].join("\n");
