import { Avatar, Row } from "interspan/pages";

export default function AvatarProfiles() {
  return (
    <Row gap={64}>
      <Avatar name="Maya Patel" size="profile" decoration={{ art: "crown", tier: "legendary" }} />
      <Avatar name="Alex Chen" size="profile" decoration={{ art: "laurel", tier: "epic" }} />
      <Avatar name="Sam Ortiz" size="profile" decoration={{ art: "bolts", tier: "epic" }} />
      <Avatar name="Noor Haddad" size="profile" decoration={{ art: "stars", tier: "rare" }} />
      <Avatar name="Ada Park" size="profile" decoration={{ art: "flame", tier: "rare" }} />
      <Avatar name="Leo Brandt" size="profile" decoration={{ art: "leaves", tier: "common" }} />
    </Row>
  );
}
