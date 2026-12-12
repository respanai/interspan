import { Code, Prose, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Prose" };

export default function Page() {
  return (
    <Doc path="/paper/prose/" name="Prose" lead="Text that arrives as plain HTML: a post from MDX or a CMS, a legal document. One wrapper gives it the system’s look.">
      <Section name="Prose">
        <Example
          stack
          code={`<Prose>
  <h2>How it works</h2>
  <p>Span-03 reads a stream <a href="/span-03">frame by frame</a> and keeps what it saw.</p>
  <ul>
    <li>Streaming video in</li>
    <li>Answers in plain language</li>
  </ul>
  <h3>Memory</h3>
  <p>Ask about <code>yesterday</code> and it answers.</p>
</Prose>`}
        >
          <Prose>
            <h2>How it works</h2>
            <p>
              Span-03 reads a stream <a href="#prose">frame by frame</a> and keeps what it saw.
            </p>
            <ul>
              <li>Streaming video in</li>
              <li>Answers in plain language</li>
            </ul>
            <h3>Memory</h3>
            <p>
              Ask about <code>yesterday</code> and it answers.
            </p>
          </Prose>
        </Example>
        <Text size="body">
          Blocks sit 24 apart. A heading takes 40 above. Use Prose only for text you do not write as components. It takes <Code copy>h2</Code>, <Code copy>h3</Code>, paragraphs, lists, links, quotes, code, tables, pictures and rules.
        </Text>
      </Section>
      <Source name="prose" />
    </Doc>
  );
}
