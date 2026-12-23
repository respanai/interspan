import { Code, CodeBlock, Kbd, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Code in a sentence or a block, colored or drawn as a diagram, or a key to press.";

export const metadata = docMetadata("Code", LEAD, "/pages/code/");

export default function Page() {
  return (
    <Doc path="/pages/code/" name="Code" lead={LEAD}>
      <Section name="Inline">
        <Example name="code/inline" />
      </Section>
      <Section name="A value to copy">
        <Example name="code/copy-text" />
      </Section>
      <Section name="Block">
        <Example name="code/block" />
      </Section>
      <Section name="File name">
        <Example name="code/title" />
      </Section>
      <Section name="Highlighting">
        <Example name="code/highlight" />
      </Section>
      <Section name="Theme">
        <Example name="code/theme" />
      </Section>
      <Section name="Diagram">
        <Example name="code/diagram" />
        <Example name="code/sequence" />
      </Section>
      <Section name="Key">
        <Example name="code/kbd" />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Component", nowrap: true }, { name: "Prop", nowrap: true }, { name: "Values", under: true }]}
          rows={[
            [
              <Code key="1" copy>
                Code
              </Code>,
              "children",
              "The name, as text.",
            ],
            [
              <Code key="copy-text" copy>
                CopyText
              </Code>,
              "children, text",
              "The value as shown, and what it copies when that differs.",
            ],
            [
              <Code key="2" copy>
                CodeBlock
              </Code>,
              <Code key="c" copy>
                code
              </Code>,
              "The lines, as one string, or colored by highlight.",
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
              <Code key="wrap-block" copy>
                CodeBlock
              </Code>,
              <Code key="wrap" copy>
                wrap
              </Code>,
              "Long lines break to the next, for a key or an address that must be seen whole.",
            ],
            [
              <Code key="5" copy>
                highlight
              </Code>,
              "code, lang, theme",
              "Colors code with Shiki. From /highlight, with shiki installed. Any Shiki language; an unknown one stays plain. Theme: interspan, any Shiki theme, or a light and dark pair. In Next.js with Cache Components, call it and drawDiagram in a function marked \"use cache\".",
            ],
            [
              <Code key="6" copy>
                Diagram
              </Code>,
              <Code key="d" copy>
                diagram
              </Code>,
              "A drawing from drawDiagram, Mermaid source in. From /diagram, with mermaid installed.",
            ],
            [
              <Code key="7" copy>
                Diagram
              </Code>,
              <Code key="l" copy>
                label
              </Code>,
              "What the diagram shows, for a screen reader.",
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
