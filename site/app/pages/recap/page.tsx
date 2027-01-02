import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "How a day, a week or a month went, on one card that is read in seconds.";
export const metadata = docMetadata("Recap", LEAD, "/pages/recap/");

export default function Page() {
  return <Doc path="/pages/recap/" name="Recap" lead={LEAD}>
    <Section name="A day"><Example name="recap/basic" /></Section>
    <Section name="Numbers alone"><Example name="recap/figures" /></Section>
    <Section name="Props"><Props
        of="Recap"
        rows={[
          ["label", "What it is about: Friday, Jan 1."],
          ["title", "The one thing worth saying, as a sentence."],
          ["scene", "The scene on top. art picks it, tier the colors of those with none of their own. The better the news, the higher the tier."],
          ["by", "Whose it is, before the label: an Avatar."],
          ["children", "RecapParts, one under another."],
        ]}
      /><Props
        of="RecapPart"
        rows={[
          ["name", "What it is, in a few words. Left out where the part says so itself."],
          ["aside", "At the end of the name’s line: a count, a plain Picker."],
          ["children", "RecapFigures, a RecapList, a chart, an Award."],
        ]}
      /><Props
        of="RecapFigures"
        rows={[
          ["items", "Two to four: name, value and format, with the against of each. diff adds lines added and removed. tone colors the icon."],
          ["against", "Whom they are set against. Without it there are no bars."],
        ]}
      /><Props
        of="RecapList"
        rows={[
          ["label", "Read out for the list."],
          ["items", "Links, each with an icon in the tone of how it stands, a title, where it is from and its state in a word."],
        ]}
      /></Section>
    <Source name="recap" />
  </Doc>;
}
