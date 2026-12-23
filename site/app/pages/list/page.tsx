import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Bullets, numbers, ruled lines or a compact plain list.";

export const metadata = docMetadata("List", LEAD, "/pages/list/");

export default function Page() {
  return (
    <Doc path="/pages/list/" name="List" lead={LEAD}>
      <Section name="Bullet">
        <Example name="list/bullet" />
      </Section>
      <Section name="Number">
        <Example name="list/number" />
      </Section>
      <Section name="Ruled in two columns">
        <Example name="list/ruled" />
      </Section>
      <Section name="Plain">
        <Example name="list/plain" />
      </Section>
      <Section name="Props">
        <Props
        of="List"
        rows={[
          ["variant", "bullet, number, ruled, plain. Plain has no marks, rules or insets and keeps items 8 px apart"],
          ["items", "One entry per line."],
          ["columns", "1, 2. Two read across and are one on a phone.", "1"],
        ]}
      />
      </Section>
      <Source name="list" />
    </Doc>
  );
}
