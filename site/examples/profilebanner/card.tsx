import { Avatar, Award, HoverCard, Link, ProfileBanner, Row, Text } from "interspan/pages";

export default function ProfileBannerCard() {
  const alex = (
    <ProfileBanner decoration={{ art: "bolts", tier: "epic" }}>
      <Avatar name="Alex Chen" size="profile" showName description="Engineering" decoration={{ art: "bolts", tier: "epic" }} />
      <Row gap={16}>
        <Award art="rocket" name="First deploy" count={3} tier="rare" />
        <Award art="mug" name="Early" count={1} tier="common" />
      </Row>
    </ProfileBanner>
  );
  return (
    <Text>
      Written by <HoverCard preview={alex}><Link variant="inline" href="#alex">Alex Chen</Link></HoverCard>
    </Text>
  );
}
