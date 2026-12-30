import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A title, the line under it and its actions, spaced as one unit.";

export const metadata = docMetadata("Heading", LEAD, "/pages/heading/");

export default function Page() {
  return (
    <Doc path="/pages/heading/" name="Heading" lead={LEAD}>
      <Section name="A page">
        <Example name="heading/page" />
      </Section>
      <Section name="A part and a group">
        <Example name="heading/section" />
      </Section>
      <Section name="Badges and facts">
        <Example name="heading/facts" />
      </Section>
      <Section name="A screen on a phone">
        <Example name="heading/back" />
      </Section>
      <Section name="Props">
        <Props
        of="Heading"
        rows={[
          ["title", "The words"],
          ["rename", "Set label, editing and onEditingChange to edit the title in place on double-click or from a menu. Save the trimmed title in onSave. Throw an error to keep the draft visible."],
          ["size", "display (h1), title (h2), heading (h3)", "display"],
          ["description", "One or two sentences, 24 px under a page title, 16 px under the others"],
          ["back", "name and href of where the screen was opened from: an arrow before the title, all on one middle"],
          ["badges", "Beside the title: a Badge, a star"],
          ["facts", "name and value for each, on one line under the title"],
          ["actions", "Buttons on the title’s line, at the end"],
          ["id", "For a link to the title"],
          ["tools", "A page’s filters and search, on their own lines under the title"],
        ]}
      />
      </Section>
      <Source name="heading" />
    </Doc>
  );
}
