import { Code, CodeBlock, Link, Table, Text } from "interspan/pages";
import { site } from "interspan/pages/registry";
import { Doc, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { SkillInstall } from "@/components/skill-install";
import { skill } from "@/craft/skill";

const LEAD = "These docs, for a coding agent.";

export const metadata = docMetadata(
  "Agents",
  LEAD,
  "/pages/agents/",
  "Give a coding agent Interspan’s docs: every page as Markdown, llms.txt, the design rules as a skill, and components as shadcn registry files.",
);

const RULE = `Build screens with Interspan. Read ${site}/llms.txt for its components.`;

const FILES: [address: string, holds: string][] = [
  ["/llms.txt", "Every page, with a line about each"],
  ["/llms-full.txt", "All of the docs in one file"],
  ["/pages/button.md", "One page as Markdown. Add .md to any page’s address."],
  ["/skills/interspan/SKILL.md", "The design rules, the setup and the list of components"],
  ["/r/registry.json", "Every component a shadcn command can add"],
  ["/r/button.json", "One component’s React source and styles"],
];

export default function Page() {
  return (
    <Doc path="/pages/agents/" name="Agents" lead={LEAD}>
      <Section name="Point it here">
        <Text size="body">Put this in AGENTS.md or CLAUDE.md:</Text>
        <CodeBlock code={RULE} />
      </Section>
      <Section name="Add the skill">
        <Text size="body">
          The skill holds the design rules, so a page an agent builds looks like one made by hand. See <Link href="/skills/" variant="inline">Skills</Link>.
        </Text>
        <SkillInstall skill={skill} />
      </Section>
      <Section name="Files">
        <Table
          columns={[{ name: "Address", nowrap: true }, { name: "What it holds", under: true }]}
          rows={FILES.map(([address, holds]) => [
            <Code key="a" copy={`${site}${address}`}>
              {address}
            </Code>,
            holds,
          ])}
        />
      </Section>
      <Section name="With shadcn">
        <Text size="body">In a project that already uses shadcn, add a component from its file:</Text>
        <CodeBlock code={`npx shadcn@latest add ${site}/r/button.json`} />
      </Section>
    </Doc>
  );
}
