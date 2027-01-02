import { Avatar, Bracket, type BracketMatch } from "interspan/pages";

const match = (people: string, won?: string): BracketMatch => ({ sides: people.split(" ").map((name) => ({ id: name, person: <Avatar name={name} showName /> })), won });

export default function BracketThree() {
  return <Bracket label="Design cup" rounds={[{ name: "Semifinals", matches: [match("Maya Alex Jo", "Jo"), match("Ines Sam", "Ines")] }, { name: "Final", matches: [match("Jo Ines", "Ines")] }]} />;
}
