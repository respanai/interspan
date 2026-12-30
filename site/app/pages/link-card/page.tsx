import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "A link to one thing elsewhere: its name, with a logo and a line if it has them.";

export const metadata = docMetadata("LinkCard", LEAD, "/pages/link-card/");

export default function Page() {
  return (
    <Doc path="/pages/link-card/" name="LinkCard" lead={LEAD}>
      <Section name="LinkCard">
        <Example name="linkcard/basic" />
      </Section>
      <Section name="Names only">
        <Example name="linkcard/names" />
      </Section>
      <Section name="Props">
        <Props
        of="LinkCard"
        rows={[
          ["href", "Where it goes."],
          ["logo", "A small mark in a square: a ProviderLogo, or your own mark. Leave it out rather than draw a stand-in."],
          ["name", "What it is."],
          ["description", "One line about it."],
        ]}
      />
      </Section>
      <Source name="link-card" />
    </Doc>
  );
}
