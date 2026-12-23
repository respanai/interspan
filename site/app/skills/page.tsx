import { CodeBlock, Rows, Stack } from "interspan/pages";
import { Doc, Section } from "@/components/doc";
import { pageMetadata } from "@/components/meta";
import { learnedFrom, parts } from "@/craft/rules";
import { skill } from "@/craft/skill";
import { SkillInstall } from "@/components/skill-install";

const LEAD = "The Interspan rules as an agent skill. Start a request with /interspan.";

export const metadata = pageMetadata({
  title: "Skills - Interspan",
  description:
    "The Interspan design rules as an agent skill for Claude Code and other coding agents. Start a request with /interspan.",
  path: "/skills/",
  markdown: true,
});

const USES = [
  "/interspan build a pricing page with three plans",
  "/interspan review src/app/page.tsx",
  "/interspan fix the spacing on this page",
  "/interspan why is this button 44px",
];

export default function Page() {
  return (
    <Doc path="/skills/" name="Skills" lead={LEAD}>
      <Section name="Install">
        <SkillInstall skill={skill} />
      </Section>
      <Section name="Use">
        <Stack gap={8}>
          {USES.map((use) => (
            <CodeBlock key={use} code={use} />
          ))}
        </Stack>
      </Section>
      <Section name="Rules">
        <Rows
          items={parts.map((p) => ({
            href: `/skills/${p.name.toLowerCase()}/`,
            title: p.name,
            trail: `${p.rules.length} rules`,
          }))}
        />
      </Section>
      <Section name="Sources">
        <Rows items={learnedFrom.map((s) => ({ href: s.href, title: s.name, trail: s.topic }))} />
      </Section>
    </Doc>
  );
}
