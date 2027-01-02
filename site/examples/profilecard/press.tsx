import { Avatar, Button, PressCard, ProfileCard, Text } from "interspan/pages";

export default function ProfileCardPress() {
  const alex = <ProfileCard name="Alex Chen" facts={["Design", "New York, 2:14 PM"]} actions={<Button size="small" variant="secondary">Message</Button>} />;
  return (
    <Text as="div">
      <PressCard label="Alex Chen" card={alex}>
        <Avatar name="Alex Chen" showName />
      </PressCard>
    </Text>
  );
}
