import { Avatar, Row } from "interspan/pages";

export default function AvatarPresence() {
  return (
    <Row gap={24}>
      <Avatar name="Maya Patel" presence="active" showName />
      <Avatar name="Alex Chen" presence="away" showName description="12m" />
      <Avatar name="Sam Ortiz" presence="offline" showName description="3h" />
    </Row>
  );
}
