import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "What someone earned to wear on their picture, picked on the picture and its banner.";
export const metadata = docMetadata("DecorationPicker", LEAD, "/pages/decoration-picker/");

export default function Page() {
  return <Doc path="/pages/decoration-picker/" name="DecorationPicker" lead={LEAD}>
    <Section name="Earned and not yet"><Example name="decorationpicker/basic" /></Section>
    <Section name="Props"><Props
        of="DecorationPicker"
        rows={[
          ["label", "What it is, over the choices."],
          ["name", "Whose picture it is. Its initials stand in without one."],
          ["src", "Their picture."],
          ["round", "A circle, where the app shows round ones."],
          ["items", "What can be earned, in order: art, tier, name, earned and description. One not earned is gray and can’t be picked, so its description says what it takes."],
          ["value", "The art worn, or null for none."],
          ["onChange", "Runs with the art picked, or null."],
        ]}
      /></Section>
    <Source name="decoration-picker" />
  </Doc>;
}
