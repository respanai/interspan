import { Code, CodeBlock, Kbd, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Code" };

export default function Page() {
  return (
    <Doc path="/pages/code/" name="Code" lead="Respan Mono on a wash. In a sentence, or as lines of their own.">
      <Section name="In a sentence">
        <Example name="code/inline" />
      </Section>
      <Section name="Block">
        <Example name="code/block" />
      </Section>
      <Section name="Key">
        <Example name="code/kbd" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values" }]}
          rows={[
            [
              <Code key="1" copy>
                Code
              </Code>,
              "children",
              "The name, as text.",
            ],
            [
              <Code key="2" copy>
                CodeBlock
              </Code>,
              <Code key="c" copy>
                code
              </Code>,
              "The lines, as one string.",
            ],
            [
              <Code key="3" copy>
                Kbd
              </Code>,
              "children",
              "The key, as text.",
            ],
          ]}
        />
      </Section>
      <Source name="code" />
    </Doc>
  );
}
