import { Avatar, Row, Stack } from "interspan/pages";

const WORN = [
  { art: "leaves", tier: "common" },
  { art: "bolts", tier: "rare" },
  { art: "laurel", tier: "rare" },
  { art: "stars", tier: "epic" },
  { art: "flame", tier: "epic" },
  { art: "crown", tier: "legendary" },
] as const;

export default function AvatarDecorations() {
  return (
    <Stack gap={24}>
      <Row gap={24}>
        {WORN.map((decoration) => (
          <Avatar key={decoration.art} name="Maya Patel" size="large" decoration={decoration} />
        ))}
      </Row>
      <Row gap={24}>
        {WORN.map((decoration) => (
          <Avatar key={decoration.art} name="Alex Chen" round decoration={decoration} />
        ))}
      </Row>
      <Avatar name="Maya Patel" size="large" showName description="Design" decoration={{ art: "laurel", tier: "rare" }} />
    </Stack>
  );
}
