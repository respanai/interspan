import { Avatar, Row, Stack } from "interspan/pages";

const WORN = [
  { art: "leaves", tier: "common" },
  { art: "bolts", tier: "rare" },
  { art: "laurel", tier: "rare" },
  { art: "stars", tier: "epic" },
  { art: "flame", tier: "epic" },
  { art: "crown", tier: "legendary" },
] as const;
/** In colors of their own. */
const PAINTED = [
  { art: "harvest", tier: "common" },
  { art: "blossom", tier: "rare" },
  { art: "fireflies", tier: "epic" },
  { art: "snowfall", tier: "common" },
  { art: "neon", tier: "epic" },
  { art: "drones", tier: "epic" },
  { art: "orbit", tier: "epic" },
  { art: "code", tier: "epic" },
  { art: "drip", tier: "epic" },
  { art: "arcade", tier: "rare" },
  { art: "dragon", tier: "legendary" },
  { art: "train", tier: "epic" },
  { art: "daylight", tier: "epic" },
  { art: "cat", tier: "common" },
  { art: "ribbon", tier: "common" },
  { art: "critters", tier: "common" },
  { art: "otter", tier: "epic" },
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
      <Row gap={24}>
        {PAINTED.map((decoration) => (
          <Avatar key={decoration.art} name="Maya Patel" size="large" decoration={decoration} />
        ))}
      </Row>
      <Row gap={24}>
        {PAINTED.map((decoration) => (
          <Avatar key={decoration.art} name="Alex Chen" decoration={decoration} />
        ))}
      </Row>
      <Avatar name="Maya Patel" size="large" showName description="Design" decoration={{ art: "laurel", tier: "rare" }} />
    </Stack>
  );
}
