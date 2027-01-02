import { Award, Badge, BrandMark, Button, ProfileCard, Row } from "interspan/pages";

export default function ProfileCardBasic() {
  return (
    <ProfileCard
      name="Maya Patel"
      scene={{ art: "crown", tier: "epic" }}
      decoration={{ art: "crown", tier: "epic" }}
      tag={<Badge tone="warning">OOO</Badge>}
      facts={["Engineering, Platform", "San Francisco, 11:14 AM"]}
      links={
        <>
          <Button size="small" variant="plain" icon={<BrandMark name="slack" decorative />} label="Slack" href="https://slack.com" />
          <Button size="small" variant="plain" icon={<BrandMark name="github" decorative />} label="GitHub" href="https://github.com" />
        </>
      }
      actions={
        <>
          <Button size="small" variant="secondary">Message</Button>
          <Button size="small" variant="secondary">Profile</Button>
        </>
      }
    >
      <Row gap={8}>
        <Award art="rocket" name="First deploy" count={3} tier="rare" />
        <Award art="mug" name="Early" count={1} tier="common" />
      </Row>
    </ProfileCard>
  );
}
