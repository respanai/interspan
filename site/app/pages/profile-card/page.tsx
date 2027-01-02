import { Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A person in little, opened by a press on their name or picture.";

export const metadata = docMetadata("ProfileCard", LEAD, "/pages/profile-card/");

export default function Page() {
  return (
    <Doc path="/pages/profile-card/" name="ProfileCard" lead={LEAD}>
      <Section name="Example">
        <Example name="profilecard/basic" />
      </Section>
      <Section name="On a press">
        <Example name="profilecard/press" />
        <Text size="body">A pointer that passes over a page of names opens none. In a MessageRun, give it as authorPreview.</Text>
      </Section>
      <Section name="Props">
        <Props
          of="ProfileCard"
          rows={[
            ["name", "Who it is"],
            ["src", "Their picture. Initials stand in where it is missing"],
            ["decoration", "What hangs on the picture, as on an Avatar: art, tier"],
            ["scene", "The scene over them, as in a ProfileBanner. Left out, it starts with the picture"],
            ["tag", "Right after the name: a Badge that says they are out"],
            ["facts", "What they do and where they are, a line each"],
            ["links", "Ways to reach them, at its foot: plain Buttons with an icon alone"],
            ["actions", "Up to two small Buttons for where it leads, beside the picture"],
            ["children", "More on them, a line or a small chart each"],
          ]}
        />
        <Part name="PressCard">
          <Props
            of="PressCard"
            rows={[
              ["label", "What the card is about, read out as it opens"],
              ["card", "The card, a ProfileCard"],
              ["children", "What opens it: a name, a picture, or a link, which with Command or Control still opens in a new tab"],
            ]}
          />
        </Part>
      </Section>
      <Source name="profile-card" />
    </Doc>
  );
}
