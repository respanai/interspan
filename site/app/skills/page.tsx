import { CodeBlock, Rows, Stack } from "interspan/pages";
import { Doc, Section } from "@/components/doc";
import { learnedFrom, parts } from "@/craft/rules";
import { skill } from "@/craft/skill";
import { SkillInstall } from "@/components/skill-install";

export const metadata = { title: "Skills" };

const USES = [
  "/interspan build a pricing page with three plans",
  "/interspan review src/app/page.tsx",
  "/interspan fix the spacing on this page",
  "/interspan why is this button 44px",
];

export default function Page() {
  const count = parts.reduce((n, p) => n + p.rules.length, 0);
  return (
    <Doc path="/skills/" name="Skills" lead="Teach your coding agent the Interspan rules. Install once, then start a request with /interspan.">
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
      <Section name={`Rules, ${count} in five parts`}>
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
