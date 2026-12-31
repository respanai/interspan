import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The head of a person’s page or card: the scene of what they earned. It moves for five seconds, then under a pointer.";
export const metadata = docMetadata("ProfileBanner", LEAD, "/pages/profile-banner/");

export default function Page() {
  return <Doc path="/pages/profile-banner/" name="ProfileBanner" lead={LEAD}>
    <Section name="On a page"><Example name="profilebanner/basic" /></Section>
    <Section name="In a card"><Example name="profilebanner/card" /></Section>
    <Section name="Scenes"><Example name="profilebanner/scenes" /></Section>
    <Section name="Props"><Props
        of="ProfileBanner"
        rows={[
          ["decoration", "What they wear, the same as on their Avatar. art sets the scene, tier the colors of those with none of their own."],
          ["children", "Who they are: an Avatar of size profile, which stands over the scene’s edge, then anything about them."],
        ]}
      /></Section>
    <Source name="profile-banner" />
  </Doc>;
}
