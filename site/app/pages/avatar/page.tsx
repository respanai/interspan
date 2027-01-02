import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "The square mark of a person, an agent or the system.";
export const metadata = docMetadata("Avatar", LEAD, "/pages/avatar/");

export default function Page() {
  return <Doc path="/pages/avatar/" name="Avatar" lead={LEAD}>
    <Section name="People and agents"><Example name="avatar/basic" /></Section>
    <Section name="Among icons"><Example name="avatar/icon" /></Section>
    <Section name="Round"><Example name="avatar/round" /></Section>
    <Section name="Stack"><Example name="avatar/stack" /></Section>
    <Section name="Presence"><Example name="avatar/presence" /></Section>
    <Section name="Place"><Example name="avatar/place" /></Section>
    <Section name="What a person wears"><Example name="avatar/marks" /></Section>
    <Section name="Decorations"><Example name="avatar/decorations" /></Section>
    <Section name="Profile"><Example name="avatar/profile" /></Section>
    <Section name="Decorations on a profile"><Example name="avatar/profiles" /></Section>
    <Section name="Props"><Props
        of="Avatar"
        rows={[
          ["name", "Gives the initials, and the name read out."],
          ["src", "A picture. The initials stay if it can’t load."],
          ["kind", "person, agent or system. Agents wear inverse ink."],
          ["size", "icon among icons, with one letter, small in a line of text, large beside a name and its description, profile at the head of a person’s page or card."],
          ["round", "A circle, for a face among round ones."],
          ["presence", "Whether they are here now, as a dot on the corner: active, away or offline. The word is read out."],
          ["place", "Where they are, as a small flag on the corner: { flag, name }. flag is its emoji, name is read out. It takes no room."],
          ["decoration", "Something earned, hung over the edge: { art, tier }. art is laurel, crown, flame, leaves, bolts or stars in the colors of its tier, an Award’s, or harvest, blossom, fireflies, snowfall, neon, drones, orbit, code, drip, arcade, dragon, train, daylight, cat, ribbon, critters or otter in colors of its own. It takes no room. At size profile it moves for five seconds, then under a pointer; smaller, only under a pointer."],
          ["showName", "Sets the name beside the mark."],
          ["description", "More on it, beside the name: a role, a handle."],
          ["detail", "The older name of description"],
        ]}
      /><Props
        of="AvatarStack"
        rows={[
          ["people", "Who, in order: { name, src, kind, role } each. Five show, then a count. role is owner, editor or viewer, each with a ring of its own."],
          ["label", "What they have in common, before their names in the tooltip and read out: Read by."],
        ]}
      /></Section>
    <Source name="avatar" />
  </Doc>;
}
