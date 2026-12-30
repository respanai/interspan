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
    </Stack>
  );
}
