import { Rows } from "interspan/pages";
import { Doc, Section } from "@/components/doc";
import { learnedFrom, parts } from "@/craft/rules";
import { skill } from "@/craft/skill";
import { SkillInstall } from "@/components/skill-install";

export const metadata = { title: "Craft" };

export default function Page() {
  const count = parts.reduce((n, p) => n + p.rules.length, 0);
  return (
    <Doc path="/skills/" name="Craft" lead={`${count} rules in five parts. Each one names where the system keeps it.`}>
      <Rows
        items={parts.map((p) => ({
          href: `/skills/${p.name.toLowerCase()}/`,
          title: p.name,
          trail: `${p.rules.length} rules`,
        }))}
      />
      <Section name="Install as a skill">
        <SkillInstall skill={skill} />
      </Section>
      <Section name="Learned from">
        <Rows items={learnedFrom.map((s) => ({ href: s.href, title: s.name, trail: s.topic }))} />
      </Section>
    </Doc>
  );
}
