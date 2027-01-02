import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "What someone earned to wear on their picture, picked on the picture and its banner.";
export const metadata = docMetadata("DecorationPicker", LEAD, "/pages/decoration-picker/");

export default function Page() {
  return <Doc path="/pages/decoration-picker/" name="DecorationPicker" lead={LEAD}>
    <Section name="Earned and not yet"><Example name="decorationpicker/basic" /></Section>
    <Section name="Face and banner apart"><Example name="decorationpicker/parts" /></Section>
    <Section name="Props"><Props
        of="DecorationPicker"
        rows={[
          ["label", "What it is, over the choices."],
          ["hideLabel", "Reads the label out without showing it, where a tab or a title already says it."],
          ["part", "face picks what hangs on the picture, banner what is behind it. Left out, one choice is both."],
          ["other", "What they wear on the other part: every tile shows it too, so each choice is seen with what it joins."],
          ["name", "Whose picture it is. Its initials stand in without one."],
          ["src", "Their picture."],
          ["round", "A circle, where the app shows round ones."],
          ["items", "What can be earned, in order: art, tier, name, earned and description. The ones not earned stand in a group of their own, gray, and can’t be picked, so their description says what each takes."],
          ["value", "The art worn, or null for none. undefined picks no tile, for someone who wears a mix."],
          ["onChange", "Runs with the art picked, or null."],
        ]}
      /></Section>
    <Source name="decoration-picker" />
  </Doc>;
}
