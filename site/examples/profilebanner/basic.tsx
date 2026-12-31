import { Avatar, Award, ProfileBanner, Row } from "interspan/pages";

export default function ProfileBannerBasic() {
  return (
    <ProfileBanner decoration={{ art: "crown", tier: "epic" }}>
      <Avatar name="Maya Patel" size="profile" showName description="Design" decoration={{ art: "crown", tier: "epic" }} />
      <Row gap={16}>
        <Award art="trophy" name="MVP" count={2} tier="epic" />
        <Award art="target" name="On time" count={6} tier="epic" />
        <Award art="sprout" name="Shipped" count={12} tier="rare" />
      </Row>
    </ProfileBanner>
  );
}
