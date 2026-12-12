import { Code, Link, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Link" };

export default function Page() {
  return (
    <Doc path="/paper/link/" name="Link" lead="Three variants: inline in a sentence, standalone as an action, subtle for getting around.">
      <Section name="Variants">
        <Example
          stack
          code={`<Text size="body">
  Span-03 answers from live video.{" "}
  <Link href="/span-03" variant="inline">Read the launch post</Link>.
</Text>
<Link href="/span-03" variant="standalone">Read the launch post</Link>
<Link href="/careers" variant="subtle">Careers</Link>
<Link href="https://github.com/respanai" variant="standalone">GitHub</Link>`}
        >
          <Text size="body">
            Span-03 answers from live video.{" "}
            <Link href="#variants" variant="inline">
              Read the launch post
            </Link>
            .
          </Text>
          <Link href="#variants" variant="standalone">
            Read the launch post
          </Link>
          <Link href="#variants" variant="subtle">
            Careers
          </Link>
          <Link href="https://github.com/respanai" variant="standalone">
            GitHub
          </Link>
        </Example>
        <Table
          columns={[{ name: "Variant", nowrap: true }, { name: "For" }, { name: "Under a pointer" }]}
          rows={[
            ["inline", "A link inside a sentence.", "Its underline turns to ink."],
            ["standalone", "The action of a section, on its own line.", "An underline appears."],
            ["subtle", "Navigation: bars, footers, lists.", "Soft ink turns to ink."],
          ]}
        />
        <Text size="body">A link that leaves the site carries an arrow. A link on its own line gives a finger a 44px target.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>href</Code>, "Where it goes.", "Required"],
            [<Code key="2" copy>variant</Code>, "inline, standalone, subtle", "Required"],
          ]}
        />
      </Section>
      <Source name="link" />
    </Doc>
  );
}
