import { Link, List, Rows } from "interspan/pages";
import { Doc, Section } from "@/components/doc";
import { learnedFrom, parts } from "@/craft/rules";

export const metadata = { title: "Craft" };

export default function Page() {
  const count = parts.reduce((n, p) => n + p.rules.length, 0);
  return (
    <Doc path="/craft/" name="Craft" lead={`${count} rules in five parts. Each one names where the system keeps it.`}>
      <Rows
        items={parts.map((p) => ({
          href: `/craft/${p.name.toLowerCase()}/`,
          title: p.name,
          trail: `${p.rules.length} rules`,
        }))}
      />
      <Section name="Learned from">
        <List
          variant="bullet"
          items={learnedFrom.map((s) => (
            <Link key={s.href} href={s.href} variant="inline">
              {s.name}
            </Link>
          ))}
        />
      </Section>
    </Doc>
  );
}
