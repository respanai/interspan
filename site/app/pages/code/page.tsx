import { Code, Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Code in a sentence or a block, colored, or a key to press.";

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
        <Text size="body">
          Runs on the server, so no highlighter reaches the browser. With <Code>cacheComponents</Code> on, as in a new Next.js app, start the component with <Code>{`"use cache"`}</Code>. The same goes for diagrams.
        </Text>
        <Example name="code/highlight" />
      </Section>
      <Section name="Theme">
        <Example name="code/theme" />
      </Section>
      <Section name="Key">
        <Example name="code/kbd" />
      </Section>
      <Section name="Props">
        <Props
          of="Code"
          rows={[
            ["children", "The name, as text"],
            ["copy", "A click copies it. A string is copied in place of what is shown."],
          ]}
        />
        <Part name="CodeBlock">
          <Props
            of="CodeBlock"
            rows={[
              ["code", "The lines, as one string, or colored by highlight"],
              ["title", "The file the lines belong in"],
              ["wrap", "Long lines break to the next, for a key or an address that must be seen whole"],
            ]}
          />
        </Part>
        <Part name="highlight">
          <Text size="body">
            From <Code>interspan/highlight</Code>, with <Code copy>shiki</Code> installed. A language it does not know stays plain.
          </Text>
          <Shape
            name="Argument"
            rows={[
              ["code", "The lines, as one string", "Required"],
              ["lang", "Any language Shiki knows", "Required"],
              ["theme", "interspan, any Shiki theme, or a light and dark pair", "interspan"],
            ]}
          />
        </Part>
        <Part name="CopyText">
          <Props
            of="CopyText"
            rows={[
              ["children", "The value as shown"],
              ["text", "What it copies, when that differs"],
            ]}
          />
        </Part>
        <Part name="Kbd">
          <Props
            of="Kbd"
            rows={[
              ["children", "The key, by name: Esc, K, Enter"],
            ]}
          />
        </Part>
      </Section>
      <Source name="code" />
    </Doc>
  );
}
