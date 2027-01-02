import { ProfileBanner, Stack } from "interspan/pages";

export default function ProfileBannerScenes() {
  return (
    <Stack gap={8}>
      <ProfileBanner decoration={{ art: "crown", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "laurel", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "bolts", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "stars", tier: "rare" }} />
      <ProfileBanner decoration={{ art: "flame", tier: "rare" }} />
      <ProfileBanner decoration={{ art: "leaves", tier: "common" }} />
      <ProfileBanner decoration={{ art: "harvest", tier: "common" }} />
      <ProfileBanner decoration={{ art: "blossom", tier: "rare" }} />
      <ProfileBanner decoration={{ art: "fireflies", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "snowfall", tier: "common" }} />
      <ProfileBanner decoration={{ art: "neon", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "drones", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "orbit", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "code", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "drip", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "arcade", tier: "rare" }} />
      <ProfileBanner decoration={{ art: "dragon", tier: "legendary" }} />
      <ProfileBanner decoration={{ art: "train", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "daylight", tier: "epic" }} />
      <ProfileBanner decoration={{ art: "cat", tier: "common" }} />
      <ProfileBanner decoration={{ art: "ribbon", tier: "common" }} />
      <ProfileBanner decoration={{ art: "critters", tier: "common" }} />
      <ProfileBanner decoration={{ art: "otter", tier: "common" }} />
    </Stack>
  );
}
