import { Callout, Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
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
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                tone
              </Code>,
              "note, tip, warning, error, success",
              "Required",
            ],
            [
              <Code key="k" copy>
                kind
              </Code>,
              "The word above: the matter in a few words, or false for none when the words say it all",
              "The tone's word",
            ],
            [
              <Code key="i" copy>
                icon
              </Code>,
              "A mark before the word, in the tone's color, read by no one. Not with kind false",
              "None",
            ],
            [
              <Code key="n0" copy>
                action
              </Code>,
              "One Button that answers the note",
              "None",
            ],
            [
              <Code key="d" copy>
                data-*
              </Code>,
              "Passed on to its root, for analytics",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="callout" />
    </Doc>
  );
}
