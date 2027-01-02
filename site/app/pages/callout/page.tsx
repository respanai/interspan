import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A note beside the text.";

export const metadata = docMetadata("Callout", LEAD, "/pages/callout/");

export default function Page() {
  return (
    <Doc path="/pages/callout/" name="Callout" lead={LEAD}>
      <Section name="Tones">
        <Example name="callout/tones" />
      </Section>
      <Section name="With an action">
        <Example name="callout/action" />
      </Section>
      <Section name="Its own word, or none">
        <Example name="callout/kind" />
      </Section>
      <Section name="With a mark">
        <Example name="callout/icon" />
      </Section>
      <Section name="Props">
        <Props
        of="Callout"
        rows={[
          ["tone", "note, tip, attention, warning, error, success"],
          ["kind", "The word above: the matter in a few words, or false for none when the words say it all", "The tone’s word"],
          ["icon", "A mark before the word, in the tone’s color, read by no one. Not with kind false"],
          ["action", "One Button that answers the note"],
          ["data-*", "Passed on to its root, for analytics"],
        ]}
      />
      </Section>
      <Source name="callout" />
    </Doc>
  );
}
