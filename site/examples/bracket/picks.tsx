import { Avatar, Bracket, type BracketMatch } from "interspan/pages";

const match = (people: string, pick: string, won?: string, more?: Partial<BracketMatch>): BracketMatch => ({
  sides: people.split(" ").map((name) => ({ id: name, person: <Avatar name={name} showName /> })),
  pick: { id: pick, name: pick },
  won,
  ...more,
});

export default function BracketPicks() {
  return (
    <Bracket
      label="Autumn cup"
      champion={<Avatar size="profile" name="Theo" showName />}
      rounds={[
        { name: "Round 1", matches: [match("Maya Alex", "Maya", "Maya"), match("Jo Ines", "Jo", "Ines", { note: "Upset" }), match("Sam Noor", "Sam", "Sam"), match("Lena Theo", "Theo", "Theo")] },
        { name: "Semifinals", matches: [match("Maya Ines", "Jo"), match("Sam Theo", "Theo")] },
        { name: "Final", matches: [match("Jo Theo", "Theo", undefined, { guess: { out: ["Jo"] } })] },
      ]}
    />
  );
}
