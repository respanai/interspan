import { Award, Row } from "interspan/pages";

const ART = ["crown", "rocket", "bolt", "pickaxe", "trophy", "flag", "flame", "broom", "target", "star", "swords", "heart", "shield", "chest", "sprout", "bloom", "tree", "house", "pot", "book", "lamp", "telescope", "mug", "stopwatch", "branch", "pull", "calendar", "bots", "shoe", "hundred", "podium", "medal", "coins", "bubble", "hourglass", "list", "second", "third"] as const;

export default function AwardPictures() {
  return (
    <Row gap={24}>
      {ART.map((art) => (
        <Award key={art} art={art} name={art} count={5} size="large" />
      ))}
    </Row>
  );
}
