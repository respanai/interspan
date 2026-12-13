import { Code, CodeBlock, Kbd, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Code in a sentence, in a block, or a key to press.";

export const metadata = docMetadata("Code", LEAD, "/pages/code/");

export default function Page() {
  return (
    <Doc path="/pages/code/" name="Code" lead={LEAD}>
      <Section name="Inline">
        <Example name="code/inline" />
      </Section>
      <Section name="Block">
        <Example name="code/block" />
      </Section>
      <Section name="File name">
        <Example name="code/title" />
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
              <Code key="4" copy>
                CodeBlock
              </Code>,
              <Code key="t" copy>
                title
              </Code>,
              "The file the lines belong in.",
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
