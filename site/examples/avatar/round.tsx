import { Avatar, Row } from "interspan/pages";

export default function AvatarRound() {
  return (
    <Row gap={24}>
      <Avatar name="Maya Patel" round showName />
      <Avatar name="Alex Chen" round size="large" showName />
    </Row>
  );
}
