import { Code, Link, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";

export const metadata = { title: "Link" };

export default function Page() {
  return (
    <Doc path="/paper/link/" name="Link" lead="Three kinds: in a sentence, alone as an action, and quiet for getting around.">
      <Section name="Kinds">
        <Example
          stack
          code={`<Text size="body">
  Span-03 answers from live video.{" "}
  <Link href="/span-03" kind="inline">Read the launch post</Link>.
</Text>
<Link href="/span-03" kind="alone">Read the launch post</Link>
<Link href="/careers" kind="quiet">Careers</Link>
<Link href="https://github.com/respanai" kind="alone">GitHub</Link>`}
        >
          <Text size="body">
            Span-03 answers from live video.{" "}
            <Link href="#kinds" kind="inline">
              Read the launch post
            </Link>
            .
          </Text>
          <Link href="#kinds" kind="alone">
            Read the launch post
          </Link>
          <Link href="#kinds" kind="quiet">
            Careers
          </Link>
          <Link href="https://github.com/respanai" kind="alone">
            GitHub
          </Link>
        </Example>
        <Table
          columns={[{ name: "Kind", nowrap: true }, { name: "For" }, { name: "Under a pointer" }]}
          rows={[
            ["inline", "A link inside a sentence.", "Its underline turns to ink."],
            ["alone", "The action of a section, on its own line.", "An underline appears."],
            ["quiet", "Navigation: bars, footers, lists.", "Gray turns to ink."],
          ]}
        />
        <Text size="body">A link that leaves the site carries an arrow. A link on its own line gives a finger a 44px target.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "gray", fit: true }]}
          rows={[
            [<Code key="1">href</Code>, "Where it goes.", "Required"],
            [<Code key="2">kind</Code>, "inline, alone, quiet", "Required"],
          ]}
        />
      </Section>
    </Doc>
  );
}
