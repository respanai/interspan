import { Avatar, Row } from "interspan/pages";

export default function AvatarPlace() {
  return (
    <Row gap={24}>
      <Avatar name="Maya Patel" size="large" showName description="Design" place={{ flag: "🇮🇳", name: "India" }} />
      <Avatar name="Alex Chen" size="large" showName description="Engineering" place={{ flag: "🇺🇸", name: "New York" }} />
      <Avatar name="Sam Ortiz" size="large" showName description="Growth" place={{ flag: "🇲🇽", name: "Mexico City" }} presence="active" />
    </Row>
  );
}
