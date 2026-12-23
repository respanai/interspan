import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The mark of a site people sign in with or follow you on.";

export const metadata = docMetadata("BrandMark", LEAD, "/pages/brand-mark/");

export default function Page() {
  return (
    <Doc path="/pages/brand-mark/" name="BrandMark" lead={LEAD}>
      <Section name="Marks">
        <Example name="brandmark/basic" />
      </Section>
      <Section name="Props">
        <Props
          of="BrandMark"
          rows={[
            ["name", "google in its own four colors; github, x, linkedin, youtube, reddit, instagram in the text’s color"],
            ["decorative", "Not read out, for a mark beside its written name"],
          ]}
        />
      </Section>
      <Source name="brand-mark" />
    </Doc>
  );
}
