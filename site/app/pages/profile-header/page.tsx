import { Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A person’s page starts with them, as a player’s card does.";

export const metadata = docMetadata("ProfileHeader", LEAD, "/pages/profile-header/");

export default function Page() {
  return (
    <Doc path="/pages/profile-header/" name="ProfileHeader" lead={LEAD}>
      <Section name="With a scene">
        <Example name="profileheader/basic" />
        <Text size="body">It is the page’s title, so there is no Heading over it. On a phone the name goes to the top bar once it has scrolled by.</Text>
      </Section>
      <Section name="Without one">
        <Example name="profileheader/plain" />
      </Section>
      <Section name="Props">
        <Props
          of="ProfileHeader"
          rows={[
            ["name", "Whose page it is"],
            ["src", "Their picture. Initials stand in where it is missing"],
            ["decoration", "What hangs on the picture, as on an Avatar: art, tier"],
            ["scene", "The scene over them, as in a ProfileBanner. Left out, it starts with the picture"],
            ["tag", "Right after the name: a Badge that says they are out"],
            ["titles", "What they are called for now: Awards"],
            ["facts", "What they do and where they are, a line each"],
            ["about", "Their own words, on a line of their own"],
            ["links", "Ways to reach them, under that: a Row of Buttons"],
            ["actions", "Buttons, and a Menu for what is seldom used"],
            ["stats", "Up to four: name, value, note, small after it, and part, how far to the next from 0 to 1"],
            ["back", "Where the page was opened from: name, href"],
          ]}
        />
      </Section>
      <Source name="profile-header" />
    </Doc>
  );
}
