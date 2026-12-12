import { Code, Prose, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Prose" };

export default function Page() {
  return (
    <Doc path="/paper/prose/" name="Prose" lead="Text that arrives as plain HTML: a post from MDX or a CMS, a legal document. One wrapper gives it the system’s look.">
      <Section name="Prose">
        <Example name="prose/basic" />
        <Text size="body">
          Blocks sit 24 apart. A heading takes 40 above. Use Prose only for text you do not write as components. It takes <Code copy>h2</Code>, <Code copy>h3</Code>, paragraphs, lists, links, quotes, code, tables, pictures and rules.
        </Text>
      </Section>
      <Source name="prose" />
    </Doc>
  );
}
