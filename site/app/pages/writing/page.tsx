import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A place to write without a box.";

export const metadata = docMetadata("Writing", LEAD, "/pages/writing/");

export default function Page() {
  return (
    <Doc path="/pages/writing/" name="Writing" lead={LEAD}>
      <Section name="A post">
        <Example name="writing/post" />
      </Section>
      <Section name="Props">
        <Props
        of="Writing"
        rows={[
          ["size", "title, lead, reading, source"],
          ["label", "Read out"],
          ["value, onChange", "What is written"],
          ["placeholder", "What goes there"],
          ["required", "true"],
          ["disabled", "true"],
          ["ref", "The textarea"],
        ]}
      />
      </Section>
      <Source name="writing" />
    </Doc>
  );
}
