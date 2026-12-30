import { Avatar, Award, MessageRun, MessageRunItem, Row, Stack } from "interspan/pages";

export default function MessageRunPreview() {
  const maya = (
    <Stack gap={16}>
      <Avatar name="Maya Patel" description="Design" decoration={{ art: "laurel", tier: "epic" }} size="large" showName />
      <Row gap={16}>
        <Award art="medal" name="MVP" count={2} tier="legendary" />
        <Award art="stopwatch" name="On time" count={6} tier="epic" />
        <Award art="branch" name="Shipped" count={12} tier="rare" />
        <Award art="mug" name="Early" count={1} tier="common" />
      </Row>
    </Stack>
  );
  return (
    <MessageRun role="user" author="Maya Patel" authorPreview={maya} avatarDecoration={{ art: "laurel", tier: "epic" }} meta="9:41">
      <MessageRunItem>The new cover is ready to look at.</MessageRunItem>
    </MessageRun>
  );
}
