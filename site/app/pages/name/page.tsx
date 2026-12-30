import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "What a thing is called: a project, a person, a model.";

export const metadata = docMetadata("Name", LEAD, "/pages/name/");

export default function Page() {
  return (
    <Doc path="/pages/name/" name="Name" lead={LEAD}>
      <Section name="In a table">
        <Example name="name/basic" />
        <Text size="body">
          In a cell or a panel the link is known by its place, and its line shows under the pointer. The code name and what is wrong are
          in the tooltip.
        </Text>
      </Section>
      <Section name="In a sentence">
        <Example name="name/sentence" />
      </Section>
      <Section name="Long names">
        <Example name="name/long" />
        <Text size="body">
          On one line, a cut name is whole in its tooltip. With <Code>wrap</Code> it takes the lines it needs.
        </Text>
      </Section>
      <Section name="Search">
        <Example name="name/search" />
        <Text size="body">When only the code name matches, it shows beside the name.</Text>
      </Section>
      <Section name="Props">
        <Props
          of="Name"
          rows={[
            ["name", "What it is called"],
            ["mark", "An icon, a ProviderLogo or an Avatar"],
            ["href", "Its page. Leave it out in a row that is a link itself"],
            ["code", "The name machines use, in the tooltip"],
            ["showCode", "The code beside the name too"],
            ["help", "What the name means, in the tooltip. Dots stand under it"],
            ["state", "What is wrong: a tone, warning or error, and its label"],
            ["match", "What was searched for, or the place of each letter found"],
            ["wrap", "Onto more lines, not cut"],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Table
          columns={[{ name: "Do", nowrap: true }, { name: "Why" }]}
          rows={[
            ["Give a mark that tells it apart", "The same icon on every row says nothing the column’s name does not."],
            ["Mark only what is wrong", "A mark on every name is a pattern, not a signal."],
          ]}
        />
      </Section>
      <Source name="name" />
    </Doc>
  );
}
