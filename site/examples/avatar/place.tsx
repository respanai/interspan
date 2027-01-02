import { Avatar, Row } from "interspan/pages";

export default function AvatarPlace() {
  return (
    <Row gap={24}>
      <Avatar name="Maya Patel" size="large" showName description="Design" place={{ country: "in", label: "Bengaluru" }} />
      <Avatar name="Alex Chen" size="large" showName description="Engineering" place={{ country: "us", label: "New York" }} />
      <Avatar name="Sam Ortiz" size="large" showName place={{ country: "cn", label: "Shanghai" }} presence="active" />
    </Row>
  );
}
