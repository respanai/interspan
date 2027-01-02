import { Avatar, Bracket, type BracketMatch } from "interspan/pages";

const match = (people: string, won?: string): BracketMatch => ({
  sides: people.split(" ").map((name) => ({ id: name, person: <Avatar name={name} showName />, value: name === "Maya" && !won ? "120%" : undefined })),
  won,
});

export default function BracketBasic() {
  return (
    <Bracket
      label="Spring cup"
      own="Maya"
      rounds={[
        { name: "Round 1", note: "Mar 2 – 8", matches: [match("Maya Alex", "Maya"), match("Jo Ines", "Ines"), match("Sam Noor", "Sam"), match("Lena Theo", "Theo"), match("Ravi Kim", "Kim"), match("Omar Yuki", "Omar"), match("Nora Felix", "Nora"), match("Ada", "Ada")] },
        { name: "Quarterfinals", note: "Mar 9 – 15", matches: [match("Maya Ines", "Maya"), match("Sam Theo", "Theo"), match("Kim Omar", "Omar"), match("Nora Ada", "Nora")] },
        { name: "Semifinals", note: "Mar 16 – 22", matches: [match("Maya Theo"), match("Omar Nora")] },
        { name: "Final", note: "Mar 23 – 29", matches: [] },
      ]}
    />
  );
}
