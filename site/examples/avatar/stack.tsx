import { AvatarStack, Row } from "interspan/pages";

const people = ["Maya Patel", "Alex Chen", "Sam Ortiz", "Priya Nair", "Leo Brandt", "Noor Aziz", "Tom Hale"].map((name) => ({ name }));

export default function AvatarStackExample() {
  return (
    <Row gap={24}>
      <AvatarStack label="Read by" people={people.slice(0, 3)} />
      <AvatarStack label="Read by" people={people} />
    </Row>
  );
}
