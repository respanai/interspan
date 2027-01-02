import { Award, Badge, Button, ProfileHeader, Row } from "interspan/pages";

export default function ProfileHeaderBasic() {
  return (
    <ProfileHeader
      name="Maya Patel"
      scene={{ art: "crown", tier: "epic" }}
      decoration={{ art: "crown", tier: "epic" }}
      presence="active"
      tag={<Badge tone="warning">OOO until Jan 5</Badge>}
      titles={<Award art="honorTen" name="10x engineer" tier="honor" count={1} />}
      facts={["Engineering, Platform", "San Francisco, 11:14 AM"]}
      actions={
        <Row>
          <Button size="small">Message</Button>
        </Row>
      }
      stats={[
        { name: "Level", value: 12, note: "60 XP to 13", part: 0.7 },
        { name: "Streak", value: 41, note: "days" },
        { name: "Achievements", value: 9, note: "of 17" },
        { name: "Joined", value: "Mar 2024" },
      ]}
    />
  );
}
